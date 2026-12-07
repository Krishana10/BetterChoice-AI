package com.betterchoice.module.shopping.service;

import com.betterchoice.core.exception.BusinessException;
import com.betterchoice.core.security.CurrentUser;
import com.betterchoice.module.product.entity.Product;
import com.betterchoice.module.product.repository.ProductRepository;
import com.betterchoice.module.shopping.dto.ShoppingDtos.AnalyzeUrlRequest;
import com.betterchoice.module.shopping.dto.ShoppingDtos.AnalyzeUrlResponse;
import com.betterchoice.module.shopping.dto.ShoppingDtos.DealResponse;
import com.betterchoice.module.shopping.dto.ShoppingDtos.OfferResponse;
import com.betterchoice.module.shopping.dto.ShoppingDtos.PriceAlertRequest;
import com.betterchoice.module.shopping.dto.ShoppingDtos.PriceAlertResponse;
import com.betterchoice.module.shopping.dto.ShoppingDtos.PriceHistoryResponse;
import com.betterchoice.module.shopping.dto.ShoppingDtos.PricePointResponse;
import com.betterchoice.module.shopping.dto.ShoppingDtos.WishlistItemResponse;
import com.betterchoice.module.shopping.dto.ShoppingDtos.WishlistRequest;
import com.betterchoice.module.shopping.entity.PriceAlert;
import com.betterchoice.module.shopping.entity.PriceHistoryEntry;
import com.betterchoice.module.shopping.entity.ProductOffer;
import com.betterchoice.module.shopping.entity.WishlistItem;
import com.betterchoice.module.shopping.repository.PriceAlertRepository;
import com.betterchoice.module.shopping.repository.PriceHistoryRepository;
import com.betterchoice.module.shopping.repository.ProductOfferRepository;
import com.betterchoice.module.shopping.repository.WishlistRepository;
import com.betterchoice.module.user.entity.User;
import com.betterchoice.module.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.net.URI;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@Transactional(readOnly = true)
public class ShoppingService {

    private static final Pattern AMAZON_ID = Pattern.compile("(?i)(?:/dp/|/gp/product/|/gp/aw/d/)([A-Z0-9]{10})");
    private static final Pattern FLIPKART_ID = Pattern.compile("(?i)/p/(itm[a-z0-9]+)");

    private final ProductRepository productRepository;
    private final ProductOfferRepository offerRepository;
    private final PriceHistoryRepository priceHistoryRepository;
    private final WishlistRepository wishlistRepository;
    private final PriceAlertRepository priceAlertRepository;
    private final UserRepository userRepository;

    public ShoppingService(
            ProductRepository productRepository,
            ProductOfferRepository offerRepository,
            PriceHistoryRepository priceHistoryRepository,
            WishlistRepository wishlistRepository,
            PriceAlertRepository priceAlertRepository,
            UserRepository userRepository) {
        this.productRepository = productRepository;
        this.offerRepository = offerRepository;
        this.priceHistoryRepository = priceHistoryRepository;
        this.wishlistRepository = wishlistRepository;
        this.priceAlertRepository = priceAlertRepository;
        this.userRepository = userRepository;
    }

    public List<DealResponse> deals(int size) {
        int limit = Math.min(Math.max(size, 1), 20);
        Map<UUID, DealResponse> best = new LinkedHashMap<>();
        Map<UUID, Integer> counts = new LinkedHashMap<>();

        for (ProductOffer offer : offerRepository.findActiveOffers()) {
            UUID productId = offer.getProduct().getId();
            counts.merge(productId, 1, Integer::sum);
            DealResponse current = best.get(productId);
            if (current == null || offer.getPrice().compareTo(current.price()) < 0) {
                Product product = offer.getProduct();
                best.put(productId, new DealResponse(
                        productId,
                        product.getName(),
                        product.getBrand(),
                        product.getImageUrl(),
                        offer.getPrice(),
                        offer.getCurrency(),
                        product.getRatingAvg(),
                        offer.getMarketplace().getName(),
                        1));
            }
        }

        return best.values().stream()
                .map(deal -> new DealResponse(
                        deal.productId(), deal.name(), deal.brand(), deal.imageUrl(), deal.price(),
                        deal.currency(), deal.ratingAvg(), deal.marketplaceName(),
                        counts.getOrDefault(deal.productId(), 1)))
                .sorted(Comparator.comparing(DealResponse::price))
                .limit(limit)
                .toList();
    }

    public List<OfferResponse> offers(UUID productId) {
        requireProduct(productId);
        return offerRepository.findByProductId(productId).stream().map(this::toOffer).toList();
    }

    public PriceHistoryResponse priceHistory(UUID productId) {
        Product product = requireProduct(productId);
        Map<LocalDate, BigDecimal> byDay = new LinkedHashMap<>();
        for (PriceHistoryEntry entry : priceHistoryRepository.findByProductIdOrderByRecordedAtAsc(productId)) {
            LocalDate day = entry.getRecordedAt().atZone(ZoneOffset.UTC).toLocalDate();
            byDay.merge(day, entry.getPrice(), BigDecimal::min);
        }

        List<PricePointResponse> points = byDay.entrySet().stream()
                .map(entry -> new PricePointResponse(entry.getValue(), entry.getKey().atStartOfDay().toInstant(ZoneOffset.UTC)))
                .toList();

        BigDecimal current = offerRepository.findByProductId(productId).stream()
                .map(ProductOffer::getPrice)
                .min(Comparator.naturalOrder())
                .orElse(product.getBasePrice());

        BigDecimal lowest = points.stream().map(PricePointResponse::price).min(Comparator.naturalOrder()).orElse(current);
        BigDecimal highest = points.stream().map(PricePointResponse::price).max(Comparator.naturalOrder()).orElse(current);
        String currency = product.getCurrency() == null ? "INR" : product.getCurrency();
        return new PriceHistoryResponse(lowest, highest, current, currency, points);
    }

    @Transactional
    public AnalyzeUrlResponse analyzeUrl(AnalyzeUrlRequest request) {
        URI uri = parseUrl(request.url().trim());
        String externalId = sanitize(extractExternalId(uri.getPath()));
        String normalized = stripQuery(uri);
        List<ProductOffer> matches = offerRepository.matchUrl(normalized, externalId);
        if (matches.isEmpty()) {
            throw new BusinessException(
                    "PRODUCT_NOT_MATCHED",
                    "No matching product for this link yet",
                    HttpStatus.NOT_FOUND);
        }

        ProductOffer offer = matches.getFirst();
        Product product = offer.getProduct();
        List<OfferResponse> offers = offerRepository.findByProductId(product.getId()).stream().map(this::toOffer).toList();
        return new AnalyzeUrlResponse(
                marketplaceCode(uri.getHost()),
                externalId,
                product.getId(),
                product.getName(),
                product.getBrand(),
                product.getImageUrl(),
                offers,
                priceHistory(product.getId()));
    }

    public List<WishlistItemResponse> wishlist() {
        return wishlistRepository.findByUserIdOrderByCreatedAtDesc(CurrentUser.id()).stream()
                .map(this::toWishlist)
                .toList();
    }

    @Transactional
    public WishlistItemResponse addWishlist(WishlistRequest request) {
        UUID userId = CurrentUser.id();
        return wishlistRepository.findByUserIdAndProductId(userId, request.productId())
                .map(this::toWishlist)
                .orElseGet(() -> {
                    Product product = requireProduct(request.productId());
                    User user = userRepository.getReferenceById(userId);
                    WishlistItem saved = wishlistRepository.save(WishlistItem.builder()
                            .user(user)
                            .product(product)
                            .build());
                    saved.setProduct(product);
                    return toWishlist(saved);
                });
    }

    @Transactional
    public void removeWishlist(UUID productId) {
        wishlistRepository.deleteByUserIdAndProductId(CurrentUser.id(), productId);
    }

    public List<PriceAlertResponse> alerts() {
        return priceAlertRepository.findByUserIdOrderByCreatedAtDesc(CurrentUser.id()).stream()
                .map(this::toAlert)
                .toList();
    }

    @Transactional
    public PriceAlertResponse saveAlert(PriceAlertRequest request) {
        UUID userId = CurrentUser.id();
        Product product = requireProduct(request.productId());
        PriceAlert alert = priceAlertRepository.findByUserIdAndProductId(userId, request.productId())
                .orElseGet(() -> PriceAlert.builder()
                        .user(userRepository.getReferenceById(userId))
                        .product(product)
                        .targetPrice(request.targetPrice())
                        .currency(product.getCurrency() == null ? "INR" : product.getCurrency())
                        .build());
        alert.setTargetPrice(request.targetPrice());
        alert.setActive(true);
        alert.setTriggeredAt(null);
        alert.setProduct(product);
        return toAlert(priceAlertRepository.save(alert));
    }

    @Transactional
    public void removeAlert(UUID alertId) {
        PriceAlert alert = priceAlertRepository.findByIdAndUserId(alertId, CurrentUser.id())
                .orElseThrow(() -> new BusinessException("NOT_FOUND", "Alert not found", HttpStatus.NOT_FOUND));
        priceAlertRepository.delete(alert);
    }

    private Product requireProduct(UUID productId) {
        return productRepository.findByIdAndActiveTrue(productId)
                .orElseThrow(() -> new BusinessException("NOT_FOUND", "Product not found", HttpStatus.NOT_FOUND));
    }

    private OfferResponse toOffer(ProductOffer offer) {
        return new OfferResponse(
                offer.getId(),
                offer.getMarketplace().getCode(),
                offer.getMarketplace().getName(),
                offer.getUrl(),
                offer.getPrice(),
                offer.getCurrency(),
                offer.getAvailability(),
                offer.getSeller());
    }

    private WishlistItemResponse toWishlist(WishlistItem item) {
        Product product = item.getProduct();
        BigDecimal price = currentPrice(product);
        return new WishlistItemResponse(
                item.getId(),
                product.getId(),
                product.getName(),
                product.getBrand(),
                product.getImageUrl(),
                price,
                product.getCurrency() == null ? "INR" : product.getCurrency(),
                item.getCreatedAt());
    }

    private PriceAlertResponse toAlert(PriceAlert alert) {
        Product product = alert.getProduct();
        BigDecimal current = currentPrice(product);
        boolean reached = current != null && current.compareTo(alert.getTargetPrice()) <= 0;
        return new PriceAlertResponse(
                alert.getId(),
                product.getId(),
                product.getName(),
                product.getImageUrl(),
                alert.getTargetPrice(),
                current,
                alert.getCurrency(),
                Boolean.TRUE.equals(alert.getActive()),
                reached,
                alert.getCreatedAt());
    }

    private BigDecimal currentPrice(Product product) {
        return offerRepository.findByProductId(product.getId()).stream()
                .map(ProductOffer::getPrice)
                .min(Comparator.naturalOrder())
                .orElse(product.getBasePrice());
    }

    private URI parseUrl(String url) {
        try {
            URI uri = URI.create(url);
            if (uri.getHost() == null || uri.getScheme() == null || !uri.getScheme().startsWith("http")) {
                throw new IllegalArgumentException("missing host");
            }
            return uri;
        } catch (IllegalArgumentException ex) {
            throw new BusinessException("INVALID_URL", "Enter a valid product link", HttpStatus.BAD_REQUEST);
        }
    }

    private String stripQuery(URI uri) {
        return uri.getScheme() + "://" + uri.getRawAuthority() + (uri.getRawPath() == null ? "" : uri.getRawPath());
    }

    private String marketplaceCode(String host) {
        if (host == null) {
            return null;
        }
        String value = host.toLowerCase(Locale.ROOT);
        if (value.contains("amazon.")) {
            return "AMAZON";
        }
        if (value.contains("flipkart.")) {
            return "FLIPKART";
        }
        if (value.contains("myntra.")) {
            return "MYNTRA";
        }
        if (value.contains("croma.")) {
            return "CROMA";
        }
        if (value.contains("reliancedigital.")) {
            return "RELIANCE_DIGITAL";
        }
        return null;
    }

    private String extractExternalId(String path) {
        if (path == null || path.isBlank()) {
            return null;
        }
        Matcher amazon = AMAZON_ID.matcher(path);
        if (amazon.find()) {
            return amazon.group(1);
        }
        Matcher flipkart = FLIPKART_ID.matcher(path);
        if (flipkart.find()) {
            return flipkart.group(1);
        }
        String[] parts = path.split("/");
        for (int i = parts.length - 1; i >= 0; i--) {
            if (!parts[i].isBlank()) {
                return parts[i];
            }
        }
        return null;
    }

    private String sanitize(String value) {
        if (value == null) {
            return null;
        }
        String cleaned = value.replace("%", "").replace("_", "").trim();
        return cleaned.isEmpty() ? null : cleaned;
    }
}

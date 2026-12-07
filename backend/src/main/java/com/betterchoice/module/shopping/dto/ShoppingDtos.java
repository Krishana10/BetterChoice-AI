package com.betterchoice.module.shopping.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class ShoppingDtos {

    private ShoppingDtos() {
    }

    public record AnalyzeUrlRequest(@NotBlank @Size(max = 800) String url) {}

    public record WishlistRequest(@NotNull UUID productId) {}

    public record PriceAlertRequest(
            @NotNull UUID productId,
            @NotNull @DecimalMin("1.00") BigDecimal targetPrice
    ) {}

    public record OfferResponse(
            UUID id,
            String marketplaceCode,
            String marketplaceName,
            String url,
            BigDecimal price,
            String currency,
            String availability,
            String seller
    ) {}

    public record PricePointResponse(BigDecimal price, Instant recordedAt) {}

    public record PriceHistoryResponse(
            BigDecimal lowest,
            BigDecimal highest,
            BigDecimal current,
            String currency,
            List<PricePointResponse> points
    ) {}

    public record DealResponse(
            UUID productId,
            String name,
            String brand,
            String imageUrl,
            BigDecimal price,
            String currency,
            BigDecimal ratingAvg,
            String marketplaceName,
            int offerCount
    ) {}

    public record AnalyzeUrlResponse(
            String marketplaceCode,
            String externalId,
            UUID productId,
            String name,
            String brand,
            String imageUrl,
            List<OfferResponse> offers,
            PriceHistoryResponse priceHistory
    ) {}

    public record WishlistItemResponse(
            UUID id,
            UUID productId,
            String name,
            String brand,
            String imageUrl,
            BigDecimal price,
            String currency,
            Instant createdAt
    ) {}

    public record PriceAlertResponse(
            UUID id,
            UUID productId,
            String name,
            String imageUrl,
            BigDecimal targetPrice,
            BigDecimal currentPrice,
            String currency,
            boolean active,
            boolean reached,
            Instant createdAt
    ) {}
}

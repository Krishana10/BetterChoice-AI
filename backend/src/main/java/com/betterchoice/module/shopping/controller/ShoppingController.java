package com.betterchoice.module.shopping.controller;

import com.betterchoice.core.dto.ApiResponse;
import com.betterchoice.module.shopping.dto.ShoppingDtos.AnalyzeUrlRequest;
import com.betterchoice.module.shopping.dto.ShoppingDtos.AnalyzeUrlResponse;
import com.betterchoice.module.shopping.dto.ShoppingDtos.DealResponse;
import com.betterchoice.module.shopping.dto.ShoppingDtos.OfferResponse;
import com.betterchoice.module.shopping.dto.ShoppingDtos.PriceAlertRequest;
import com.betterchoice.module.shopping.dto.ShoppingDtos.PriceAlertResponse;
import com.betterchoice.module.shopping.dto.ShoppingDtos.PriceHistoryResponse;
import com.betterchoice.module.shopping.dto.ShoppingDtos.WishlistItemResponse;
import com.betterchoice.module.shopping.dto.ShoppingDtos.WishlistRequest;
import com.betterchoice.module.shopping.service.ShoppingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class ShoppingController {

    private final ShoppingService shoppingService;

    @GetMapping("/deals")
    public ResponseEntity<ApiResponse<List<DealResponse>>> deals(
            @RequestParam(defaultValue = "8") int size) {
        return ResponseEntity.ok(ApiResponse.ok(shoppingService.deals(size)));
    }

    @GetMapping("/products/{id}/offers")
    public ResponseEntity<ApiResponse<List<OfferResponse>>> offers(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(shoppingService.offers(id)));
    }

    @GetMapping("/products/{id}/price-history")
    public ResponseEntity<ApiResponse<PriceHistoryResponse>> priceHistory(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(shoppingService.priceHistory(id)));
    }

    @PostMapping("/products/analyze-url")
    public ResponseEntity<ApiResponse<AnalyzeUrlResponse>> analyze(@Valid @RequestBody AnalyzeUrlRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(shoppingService.analyzeUrl(request)));
    }

    @GetMapping("/wishlist")
    public ResponseEntity<ApiResponse<List<WishlistItemResponse>>> wishlist() {
        return ResponseEntity.ok(ApiResponse.ok(shoppingService.wishlist()));
    }

    @PostMapping("/wishlist")
    public ResponseEntity<ApiResponse<WishlistItemResponse>> addWishlist(@Valid @RequestBody WishlistRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(shoppingService.addWishlist(request)));
    }

    @DeleteMapping("/wishlist/{productId}")
    public ResponseEntity<ApiResponse<Void>> removeWishlist(@PathVariable UUID productId) {
        shoppingService.removeWishlist(productId);
        return ResponseEntity.ok(ApiResponse.ok(null, "Removed from wishlist"));
    }

    @GetMapping("/price-alerts")
    public ResponseEntity<ApiResponse<List<PriceAlertResponse>>> alerts() {
        return ResponseEntity.ok(ApiResponse.ok(shoppingService.alerts()));
    }

    @PostMapping("/price-alerts")
    public ResponseEntity<ApiResponse<PriceAlertResponse>> saveAlert(@Valid @RequestBody PriceAlertRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(shoppingService.saveAlert(request)));
    }

    @DeleteMapping("/price-alerts/{id}")
    public ResponseEntity<ApiResponse<Void>> removeAlert(@PathVariable UUID id) {
        shoppingService.removeAlert(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Alert removed"));
    }
}

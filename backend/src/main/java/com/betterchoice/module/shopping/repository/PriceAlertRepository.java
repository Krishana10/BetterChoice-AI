package com.betterchoice.module.shopping.repository;

import com.betterchoice.module.shopping.entity.PriceAlert;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PriceAlertRepository extends JpaRepository<PriceAlert, UUID> {

    List<PriceAlert> findByUserIdOrderByCreatedAtDesc(UUID userId);

    Optional<PriceAlert> findByIdAndUserId(UUID id, UUID userId);

    Optional<PriceAlert> findByUserIdAndProductId(UUID userId, UUID productId);
}

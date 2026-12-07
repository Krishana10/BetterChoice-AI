package com.betterchoice.module.shopping.repository;

import com.betterchoice.module.shopping.entity.PriceHistoryEntry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PriceHistoryRepository extends JpaRepository<PriceHistoryEntry, UUID> {

    List<PriceHistoryEntry> findByProductIdOrderByRecordedAtAsc(UUID productId);
}

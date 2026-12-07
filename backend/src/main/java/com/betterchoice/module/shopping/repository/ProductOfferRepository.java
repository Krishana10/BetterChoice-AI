package com.betterchoice.module.shopping.repository;

import com.betterchoice.module.shopping.entity.ProductOffer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface ProductOfferRepository extends JpaRepository<ProductOffer, UUID> {

    @Query("""
            select o from ProductOffer o
            join fetch o.product p
            join fetch o.marketplace m
            where p.active = true
            order by o.price asc
            """)
    List<ProductOffer> findActiveOffers();

    @Query("""
            select o from ProductOffer o
            join fetch o.marketplace m
            where o.product.id = :productId
            order by o.price asc
            """)
    List<ProductOffer> findByProductId(@Param("productId") UUID productId);

    @Query("""
            select o from ProductOffer o
            join fetch o.product p
            join fetch o.marketplace m
            where p.active = true
              and (
                lower(o.url) = lower(:url)
                or o.externalId = :externalId
                or (:externalId is not null and lower(o.url) like lower(concat('%', :externalId, '%')))
              )
            """)
    List<ProductOffer> matchUrl(@Param("url") String url, @Param("externalId") String externalId);
}

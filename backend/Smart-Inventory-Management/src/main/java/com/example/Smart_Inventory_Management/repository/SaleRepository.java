package com.example.Smart_Inventory_Management.repository;


import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.Smart_Inventory_Management.entity.Sale;

import java.time.Instant;
import java.util.List;

public interface SaleRepository extends JpaRepository<Sale, Long> {

    /** From is inclusive, to is exclusive. */
    @Query("""
            select distinct s from Sale s
            join fetch s.details d
            join fetch d.batch b
            join fetch b.medicine
            where s.soldAt >= :from and s.soldAt < :to
            order by s.soldAt
            """)
    List<Sale> findForPeriod(@Param("from") Instant from, @Param("to") Instant to);
}
package com.example.Smart_Inventory_Management.repository;


import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.Smart_Inventory_Management.entity.Medicine;

import java.time.LocalDate;
import java.util.List;

public interface MedicineRepository extends JpaRepository<Medicine, Long> {

    Page<Medicine> findByActiveTrueAndNameContainingIgnoreCase(String name, Pageable pageable);

    boolean existsByNameIgnoreCaseAndManufacturerIgnoreCase(String name, String manufacturer);

    /** Expired batches do not count as available stock. */
    @Query("""
            select m.id as id, m.name as name, m.reorderLevel as reorderLevel,
                   coalesce(sum(b.quantity), 0) as availableQuantity
            from Medicine m
            left join m.batches b on b.expiryDate >= :today
            where m.active = true
            group by m.id, m.name, m.reorderLevel
            having coalesce(sum(b.quantity), 0) <= m.reorderLevel
            order by m.name
            """)
    List<LowStockView> findLowStock(@Param("today") LocalDate today);
    
    boolean existsByNameIgnoreCaseAndManufacturerIgnoreCaseAndIdNot(
            String name, String manufacturer, Long id);
}
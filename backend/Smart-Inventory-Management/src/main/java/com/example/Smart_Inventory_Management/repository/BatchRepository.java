package com.example.Smart_Inventory_Management.repository;


import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.Smart_Inventory_Management.entity.Batch;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface BatchRepository extends JpaRepository<Batch, Long> {

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	Optional<Batch> findByIdAndMedicineId(Long id, Long medicineId);

    boolean existsByMedicineIdAndBatchNumber(Long medicineId, String batchNumber);

    /** Locked, earliest expiry first. Call only inside a transaction. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            select b from Batch b
            where b.medicine.id = :medicineId
              and b.quantity > 0
              and b.expiryDate >= :today
            order by b.expiryDate, b.id
            """)
    List<Batch> findSellableForUpdate(@Param("medicineId") Long medicineId,
                                      @Param("today") LocalDate today);

    /** Not yet expired, but expiring on or before the given date. */
    @Query("""
            select b from Batch b
            join fetch b.medicine m
            where m.active = true
              and b.quantity > 0
              and b.expiryDate between :today and :until
            order by b.expiryDate
            """)
    List<Batch> findExpiring(@Param("today") LocalDate today,
                             @Param("until") LocalDate until);
    
    boolean existsByMedicineIdAndQuantityGreaterThanAndExpiryDateBefore(
            Long medicineId, int quantity, LocalDate date);
}
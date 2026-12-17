package com.example.Smart_Inventory_Management.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "batch",
       uniqueConstraints = @UniqueConstraint(columnNames = {"medicine_id", "batch_number"}))
@Getter
@Setter
@NoArgsConstructor
public class Batch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "medicine_id", nullable = false)
    private Medicine medicine;

    @Column(name = "batch_number", nullable = false, length = 60)
    private String batchNumber;

    @Column(nullable = false)
    private int quantity;

    @Column(name = "expiry_date", nullable = false)
    private LocalDate expiryDate;

    /** Sellable through the expiry date, expired from the next day. */
    public boolean isExpired(LocalDate today) {
        return expiryDate.isBefore(today);
    }

    public void reduceStock(int amount) {
        if (amount <= 0 || amount > quantity) {
            throw new IllegalArgumentException("Invalid stock reduction: " + amount);
        }
        quantity -= amount;
    }
}

package com.example.Smart_Inventory_Management.entity;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;



import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.*;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "medicine",
       uniqueConstraints = @UniqueConstraint(columnNames = {"name", "manufacturer"}))
@Getter
@Setter
@NoArgsConstructor
public class Medicine {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(nullable = false, length = 150)
    private String manufacturer;

    @Column(length = 80)
    private String category;

    @Column(name = "unit_price", nullable = false, precision = 12, scale = 2)
    private BigDecimal unitPrice;

    @Column(name = "reorder_level", nullable = false)
    private int reorderLevel;

    @Column(nullable = false)
    private boolean active = true;

    @OneToMany(mappedBy = "medicine", cascade = CascadeType.ALL)
    private List<Batch> batches = new ArrayList<>();

    public void addBatch(Batch batch) {
        batches.add(batch);
        batch.setMedicine(this);
    }
}

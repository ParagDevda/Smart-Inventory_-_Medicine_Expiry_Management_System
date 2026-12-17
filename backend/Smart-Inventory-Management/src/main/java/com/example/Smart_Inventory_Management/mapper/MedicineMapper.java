package com.example.Smart_Inventory_Management.mapper;

import org.springframework.stereotype.Component;

import com.example.Smart_Inventory_Management.dto.medicine.MedicineResponse;
import com.example.Smart_Inventory_Management.entity.Batch;
import com.example.Smart_Inventory_Management.entity.Medicine;
import com.example.Smart_Inventory_Management.dto.medicine.BatchResponse;


import java.time.LocalDate;
import java.util.Comparator;

@Component
public class MedicineMapper {

    public MedicineResponse toResponse(Medicine m, LocalDate today) {
        int available = m.getBatches().stream()
                .filter(b -> !b.isExpired(today))
                .mapToInt(Batch::getQuantity)
                .sum();

        var batches = m.getBatches().stream()
                .sorted(Comparator.comparing(Batch::getExpiryDate))
                .map(b -> new BatchResponse(b.getId(), b.getBatchNumber(), b.getQuantity(),
                        b.getExpiryDate(), b.isExpired(today)))
                .toList();

        return new MedicineResponse(m.getId(), m.getName(), m.getManufacturer(),
                m.getCategory(), m.getUnitPrice(), m.getReorderLevel(), available, batches);
    }
}

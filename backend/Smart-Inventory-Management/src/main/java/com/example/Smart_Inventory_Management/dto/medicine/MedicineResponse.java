package com.example.Smart_Inventory_Management.dto.medicine;


import java.math.BigDecimal;
import java.util.List;

public record MedicineResponse(Long id, String name, String manufacturer, String category,
                               BigDecimal unitPrice, int reorderLevel,
                               int availableQuantity, List<BatchResponse> batches) {
}

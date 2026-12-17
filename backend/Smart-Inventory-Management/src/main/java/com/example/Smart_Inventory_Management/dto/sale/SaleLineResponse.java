package com.example.Smart_Inventory_Management.dto.sale;


import java.math.BigDecimal;

public record SaleLineResponse(Long medicineId, String medicineName, String batchNumber,
                               int quantity, BigDecimal unitPrice, BigDecimal lineTotal) {
}

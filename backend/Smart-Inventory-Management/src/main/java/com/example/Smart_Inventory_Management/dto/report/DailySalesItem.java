package com.example.Smart_Inventory_Management.dto.report;


import java.math.BigDecimal;

public record DailySalesItem(Long medicineId, String medicineName,
                             int quantity, BigDecimal amount) {
}
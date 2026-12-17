package com.example.Smart_Inventory_Management.dto.medicine;


import java.time.LocalDate;

public record ExpiringBatchResponse(Long medicineId, String medicineName, Long batchId,
                                    String batchNumber, int quantity,
                                    LocalDate expiryDate, long daysLeft) {
}

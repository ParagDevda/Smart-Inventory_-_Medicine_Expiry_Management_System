package com.example.Smart_Inventory_Management.dto.medicine;


import java.time.LocalDate;

public record BatchResponse(Long id, String batchNumber, int quantity,
                            LocalDate expiryDate, boolean expired) {
}

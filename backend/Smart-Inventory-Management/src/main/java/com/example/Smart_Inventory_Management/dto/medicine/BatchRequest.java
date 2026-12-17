package com.example.Smart_Inventory_Management.dto.medicine;


import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record BatchRequest(
        @NotBlank @Size(max = 60) String batchNumber,
        @NotNull @Min(0) Integer quantity,
        @NotNull LocalDate expiryDate) {
}

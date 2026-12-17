package com.example.Smart_Inventory_Management.dto.medicine;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record MedicineRequest(
        @NotBlank @Size(max = 150) String name,
        @NotBlank @Size(max = 150) String manufacturer,
        @Size(max = 80) String category,
        @NotNull @DecimalMin("0.00") @Digits(integer = 10, fraction = 2) BigDecimal unitPrice,
        @NotNull @Min(0) Integer reorderLevel,
        @NotNull @Valid BatchRequest batch) {
}

package com.example.Smart_Inventory_Management.dto.sale;


import jakarta.validation.constraints.*;

public record SaleItemRequest(
        @NotNull Long medicineId,
        @NotNull @Min(1) @Max(10000) Integer quantity) {
}

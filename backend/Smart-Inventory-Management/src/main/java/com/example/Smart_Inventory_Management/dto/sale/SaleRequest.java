package com.example.Smart_Inventory_Management.dto.sale;


import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record SaleRequest(
        @NotEmpty @Size(max = 100) List<@NotNull @Valid SaleItemRequest> items) {
}

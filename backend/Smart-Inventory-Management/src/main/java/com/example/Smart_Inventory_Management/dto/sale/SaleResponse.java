package com.example.Smart_Inventory_Management.dto.sale;


import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record SaleResponse(Long id, Instant soldAt, BigDecimal totalAmount,
                           List<SaleLineResponse> lines) {
}

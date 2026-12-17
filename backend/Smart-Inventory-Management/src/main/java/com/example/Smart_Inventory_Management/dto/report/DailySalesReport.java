package com.example.Smart_Inventory_Management.dto.report;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record DailySalesReport(LocalDate date, int saleCount, int unitsSold,
                               BigDecimal totalRevenue, List<DailySalesItem> items) {
}

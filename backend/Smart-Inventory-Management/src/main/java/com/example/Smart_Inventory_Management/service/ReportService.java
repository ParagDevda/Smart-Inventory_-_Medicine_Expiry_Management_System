package com.example.Smart_Inventory_Management.service;



import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.Smart_Inventory_Management.dto.report.DailySalesItem;
import com.example.Smart_Inventory_Management.dto.report.DailySalesReport;
import com.example.Smart_Inventory_Management.entity.Medicine;
import com.example.Smart_Inventory_Management.entity.Sale;
import com.example.Smart_Inventory_Management.entity.SaleDetail;
import com.example.Smart_Inventory_Management.repository.SaleRepository;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final SaleRepository saleRepository;
    private final Clock clock;

    @Transactional(readOnly = true)
    public DailySalesReport dailySales(LocalDate requestedDate) {
        LocalDate date = requestedDate != null ? requestedDate : LocalDate.now(clock);
        ZoneId zone = clock.getZone();

        List<Sale> sales = saleRepository.findForPeriod(
                date.atStartOfDay(zone).toInstant(),
                date.plusDays(1).atStartOfDay(zone).toInstant());

        Map<Long, DailySalesItem> items = new LinkedHashMap<>();
        for (Sale sale : sales) {
            for (SaleDetail d : sale.getDetails()) {
                Medicine m = d.getBatch().getMedicine();
                items.merge(m.getId(),
                        new DailySalesItem(m.getId(), m.getName(),
                                d.getQuantity(), d.getLineTotal()),
                        (a, b) -> new DailySalesItem(a.medicineId(), a.medicineName(),
                                a.quantity() + b.quantity(), a.amount().add(b.amount())));
            }
        }

        int units = items.values().stream().mapToInt(DailySalesItem::quantity).sum();
        BigDecimal revenue = sales.stream()
                .map(Sale::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new DailySalesReport(date, sales.size(), units, revenue,
                List.copyOf(items.values()));
    }
}
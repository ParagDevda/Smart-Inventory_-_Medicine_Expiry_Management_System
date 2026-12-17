package com.example.Smart_Inventory_Management.mapper;


import org.springframework.stereotype.Component;

import com.example.Smart_Inventory_Management.dto.sale.SaleResponse;
import com.example.Smart_Inventory_Management.entity.Sale;
import com.example.Smart_Inventory_Management.dto.sale.SaleLineResponse;

@Component
public class SaleMapper {

    public SaleResponse toResponse(Sale sale) {
        var lines = sale.getDetails().stream()
                .map(d -> new SaleLineResponse(
                        d.getBatch().getMedicine().getId(),
                        d.getBatch().getMedicine().getName(),
                        d.getBatch().getBatchNumber(),
                        d.getQuantity(), d.getUnitPrice(), d.getLineTotal()))
                .toList();

        return new SaleResponse(sale.getId(), sale.getSoldAt(), sale.getTotalAmount(), lines);
    }
}

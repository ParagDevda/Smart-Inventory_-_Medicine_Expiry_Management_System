package com.example.Smart_Inventory_Management.controller;


import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.example.Smart_Inventory_Management.dto.sale.SaleRequest;
import com.example.Smart_Inventory_Management.dto.sale.SaleResponse;
import com.example.Smart_Inventory_Management.service.SaleService;

@RestController
@RequestMapping("/api/sales")
@RequiredArgsConstructor
public class SaleController {

    private final SaleService saleService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SaleResponse create(@Valid @RequestBody SaleRequest request,
                               Authentication authentication) {
        return saleService.createSale(request, authentication.getName());
    }
}

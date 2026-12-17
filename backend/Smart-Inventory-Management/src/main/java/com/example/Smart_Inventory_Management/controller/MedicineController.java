package com.example.Smart_Inventory_Management.controller;


import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.example.Smart_Inventory_Management.dto.medicine.BatchRequest;
import com.example.Smart_Inventory_Management.dto.medicine.ExpiringBatchResponse;
import com.example.Smart_Inventory_Management.dto.medicine.MedicineRequest;
import com.example.Smart_Inventory_Management.dto.medicine.MedicineResponse;
import com.example.Smart_Inventory_Management.dto.medicine.MedicineUpdateRequest;
import com.example.Smart_Inventory_Management.dto.medicine.PageResponse;
import com.example.Smart_Inventory_Management.repository.LowStockView;
import com.example.Smart_Inventory_Management.service.MedicineService;

import java.util.List;

@RestController
@RequestMapping("/api/medicines")
@RequiredArgsConstructor
public class MedicineController {

    private final MedicineService service;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MedicineResponse create(@Valid @RequestBody MedicineRequest request) {
        return service.create(request);
    }

    @GetMapping
    public PageResponse<MedicineResponse> list(
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return service.list(search, page, size);
    }

    @GetMapping("/{id}")
    public MedicineResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @PutMapping("/{id}")
    public MedicineResponse update(@PathVariable Long id,
                                   @Valid @RequestBody MedicineUpdateRequest request) {
        return service.update(id, request);
    }

    @PostMapping("/{id}/batches")
    @ResponseStatus(HttpStatus.CREATED)
    public MedicineResponse addBatch(@PathVariable Long id,
                                     @Valid @RequestBody BatchRequest request) {
        return service.addBatch(id, request);
    }

    @PutMapping("/{id}/batches/{batchId}")
    public MedicineResponse updateBatch(@PathVariable Long id,
                                        @PathVariable Long batchId,
                                        @Valid @RequestBody BatchRequest request) {
        return service.updateBatch(id, batchId, request);
    }

    @GetMapping("/low-stock")
    public List<LowStockView> lowStock() {
        return service.lowStock();
    }

    @GetMapping("/expiring")
    public List<ExpiringBatchResponse> expiring(
            @RequestParam(defaultValue = "30") @Min(1) @Max(365) int days) {
        return service.expiring(days);
    }
}

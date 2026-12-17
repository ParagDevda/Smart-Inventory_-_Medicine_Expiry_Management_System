package com.example.Smart_Inventory_Management.service;


import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.Smart_Inventory_Management.dto.medicine.BatchRequest;
import com.example.Smart_Inventory_Management.dto.medicine.ExpiringBatchResponse;
import com.example.Smart_Inventory_Management.dto.medicine.MedicineRequest;
import com.example.Smart_Inventory_Management.dto.medicine.MedicineResponse;
import com.example.Smart_Inventory_Management.dto.medicine.MedicineUpdateRequest;
import com.example.Smart_Inventory_Management.dto.medicine.PageResponse;
import com.example.Smart_Inventory_Management.entity.Batch;
import com.example.Smart_Inventory_Management.entity.Medicine;
import com.example.Smart_Inventory_Management.exception.DuplicateResourceException;
import com.example.Smart_Inventory_Management.exception.ExpiredMedicineException;
import com.example.Smart_Inventory_Management.exception.ResourceNotFoundException;
import com.example.Smart_Inventory_Management.mapper.MedicineMapper;
import com.example.Smart_Inventory_Management.repository.BatchRepository;
import com.example.Smart_Inventory_Management.repository.LowStockView;
import com.example.Smart_Inventory_Management.repository.MedicineRepository;

import java.time.Clock;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class MedicineService {

    private final MedicineRepository medicineRepository;
    private final BatchRepository batchRepository;
    private final MedicineMapper mapper;
    private final Clock clock;

    public MedicineResponse create(MedicineRequest r) {
        String name = r.name().trim();
        String manufacturer = r.manufacturer().trim();
        if (medicineRepository.existsByNameIgnoreCaseAndManufacturerIgnoreCase(name, manufacturer)) {
            throw new DuplicateResourceException("This medicine already exists");
        }
        Medicine medicine = new Medicine();
        medicine.setName(name);
        medicine.setManufacturer(manufacturer);
        medicine.setCategory(r.category());
        medicine.setUnitPrice(r.unitPrice());
        medicine.setReorderLevel(r.reorderLevel());
        medicine.addBatch(newBatch(r.batch()));
        return toResponse(medicineRepository.save(medicine));
    }

    @Transactional(readOnly = true)
    public PageResponse<MedicineResponse> list(String search, int page, int size) {
        Page<MedicineResponse> result = medicineRepository
                .findByActiveTrueAndNameContainingIgnoreCase(
                        search, PageRequest.of(page, size, Sort.by("name", "id")))
                .map(this::toResponse);
        return new PageResponse<>(result.getContent(), page, size,
                result.getTotalElements(), result.getTotalPages());
    }

    @Transactional(readOnly = true)
    public MedicineResponse get(Long id) {
        return toResponse(find(id));
    }

    public MedicineResponse update(Long id, MedicineUpdateRequest r) {
        Medicine medicine = find(id);
        String name = r.name().trim();
        String manufacturer = r.manufacturer().trim();
        if (medicineRepository.existsByNameIgnoreCaseAndManufacturerIgnoreCaseAndIdNot(
                name, manufacturer, id)) {
            throw new DuplicateResourceException("Another medicine has this name");
        }
        medicine.setName(name);
        medicine.setManufacturer(manufacturer);
        medicine.setCategory(r.category());
        medicine.setUnitPrice(r.unitPrice());
        medicine.setReorderLevel(r.reorderLevel());
        return toResponse(medicine);
    }

    public MedicineResponse addBatch(Long medicineId, BatchRequest r) {
        Medicine medicine = find(medicineId);
        String number = r.batchNumber().trim();
        checkBatchNumber(medicineId, number);
        Batch batch = newBatch(r);
        medicine.addBatch(batch);
        batchRepository.save(batch);
        return toResponse(medicine);
    }

    public MedicineResponse updateBatch(Long medicineId, Long batchId, BatchRequest r) {
        Batch batch = batchRepository.findByIdAndMedicineId(batchId, medicineId)
                .orElseThrow(() -> new ResourceNotFoundException("Batch not found"));
        String number = r.batchNumber().trim();
        if (!number.equals(batch.getBatchNumber())) {
            checkBatchNumber(medicineId, number);
        }
        batch.setBatchNumber(number);
        batch.setQuantity(r.quantity());
        batch.setExpiryDate(r.expiryDate());
        return toResponse(batch.getMedicine());
    }

    @Transactional(readOnly = true)
    public List<LowStockView> lowStock() {
        return medicineRepository.findLowStock(today());
    }

    @Transactional(readOnly = true)
    public List<ExpiringBatchResponse> expiring(int days) {
        LocalDate today = today();
        return batchRepository.findExpiring(today, today.plusDays(days)).stream()
                .map(b -> new ExpiringBatchResponse(
                        b.getMedicine().getId(), b.getMedicine().getName(),
                        b.getId(), b.getBatchNumber(), b.getQuantity(), b.getExpiryDate(),
                        ChronoUnit.DAYS.between(today, b.getExpiryDate())))
                .toList();
    }

    private Medicine find(Long id) {
        return medicineRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Medicine not found"));
    }

    private Batch newBatch(BatchRequest r) {
        Batch batch = new Batch();
        batch.setBatchNumber(r.batchNumber().trim());
        batch.setQuantity(r.quantity());
        batch.setExpiryDate(r.expiryDate());
        if (batch.isExpired(today())) {
            throw new ExpiredMedicineException("Cannot add an expired batch");
        }
        return batch;
    }

    private void checkBatchNumber(Long medicineId, String number) {
        if (batchRepository.existsByMedicineIdAndBatchNumber(medicineId, number)) {
            throw new DuplicateResourceException("Batch number already exists");
        }
    }

    private MedicineResponse toResponse(Medicine medicine) {
        return mapper.toResponse(medicine, today());
    }

    private LocalDate today() {
        return LocalDate.now(clock);
    }
}

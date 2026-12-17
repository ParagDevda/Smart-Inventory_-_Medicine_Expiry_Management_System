package com.example.Smart_Inventory_Management.service;



import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.Smart_Inventory_Management.dto.sale.SaleRequest;
import com.example.Smart_Inventory_Management.dto.sale.SaleResponse;
import com.example.Smart_Inventory_Management.entity.Batch;
import com.example.Smart_Inventory_Management.entity.Medicine;
import com.example.Smart_Inventory_Management.entity.Sale;
import com.example.Smart_Inventory_Management.entity.SaleDetail;
import com.example.Smart_Inventory_Management.exception.ExpiredMedicineException;
import com.example.Smart_Inventory_Management.exception.InsufficientStockException;
import com.example.Smart_Inventory_Management.exception.ResourceNotFoundException;
import com.example.Smart_Inventory_Management.mapper.SaleMapper;
import com.example.Smart_Inventory_Management.repository.AdminRepository;
import com.example.Smart_Inventory_Management.repository.BatchRepository;
import com.example.Smart_Inventory_Management.repository.MedicineRepository;
import com.example.Smart_Inventory_Management.repository.SaleRepository;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

@Service
@RequiredArgsConstructor
public class SaleService {

    private final SaleRepository saleRepository;
    private final MedicineRepository medicineRepository;
    private final BatchRepository batchRepository;
    private final AdminRepository adminRepository;
    private final SaleMapper mapper;
    private final Clock clock;

    @Transactional
    public SaleResponse createSale(SaleRequest request, String username) {
        Sale sale = new Sale();
        sale.setSoldAt(clock.instant());
        sale.setAdmin(adminRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found")));

        // Merge repeated medicines. Sorted ids give a fixed locking order.
        Map<Long, Integer> items = new TreeMap<>();
        request.items().forEach(i ->
                items.merge(i.medicineId(), i.quantity(), Integer::sum));

        items.forEach((medicineId, quantity) -> addMedicine(sale, medicineId, quantity));

        return mapper.toResponse(saleRepository.save(sale));
    }

    private void addMedicine(Sale sale, Long medicineId, int requested) {
        Medicine medicine = medicineRepository.findById(medicineId)
                .filter(Medicine::isActive)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Medicine not found: " + medicineId));

        LocalDate today = LocalDate.now(clock);
        List<Batch> batches = batchRepository.findSellableForUpdate(medicineId, today);
        int available = batches.stream().mapToInt(Batch::getQuantity).sum();

        if (available == 0 && batchRepository
                .existsByMedicineIdAndQuantityGreaterThanAndExpiryDateBefore(
                        medicineId, 0, today)) {
            throw new ExpiredMedicineException(
                    medicine.getName() + " has only expired stock");
        }
        if (available < requested) {
            throw new InsufficientStockException(
                    "Only " + available + " units of " + medicine.getName() + " available");
        }

        int remaining = requested;
        for (Batch batch : batches) {
            if (remaining == 0) {
                break;
            }
            int taken = Math.min(remaining, batch.getQuantity());
            batch.reduceStock(taken);

            SaleDetail detail = new SaleDetail();
            detail.setBatch(batch);
            detail.setQuantity(taken);
            detail.setUnitPrice(medicine.getUnitPrice());
            sale.addDetail(detail);

            remaining -= taken;
        }
    }
}

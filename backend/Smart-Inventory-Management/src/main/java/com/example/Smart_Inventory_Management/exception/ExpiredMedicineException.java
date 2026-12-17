package com.example.Smart_Inventory_Management.exception;

import org.springframework.http.HttpStatus;

public class ExpiredMedicineException extends ApiException {

    public ExpiredMedicineException(String message) {
        super(HttpStatus.UNPROCESSABLE_CONTENT, "EXPIRED_MEDICINE", message);
    }
}

package com.example.Smart_Inventory_Management.exception;

import org.springframework.http.HttpStatus;

public class OperationNotAllowedException extends ApiException {

    public OperationNotAllowedException(String message) {
        super(HttpStatus.CONFLICT, "OPERATION_NOT_ALLOWED", message);
    }
}
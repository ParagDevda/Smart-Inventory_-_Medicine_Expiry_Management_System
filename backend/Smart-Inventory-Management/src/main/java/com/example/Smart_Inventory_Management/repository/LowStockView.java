package com.example.Smart_Inventory_Management.repository;

public interface LowStockView {
    Long getId();
    String getName();
    Integer getReorderLevel();
    Long getAvailableQuantity();
}
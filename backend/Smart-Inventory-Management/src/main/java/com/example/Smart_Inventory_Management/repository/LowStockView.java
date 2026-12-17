package com.pharmacy.repository;

public interface LowStockView {
    Long getId();
    String getName();
    Integer getReorderLevel();
    Long getAvailableQuantity();
}
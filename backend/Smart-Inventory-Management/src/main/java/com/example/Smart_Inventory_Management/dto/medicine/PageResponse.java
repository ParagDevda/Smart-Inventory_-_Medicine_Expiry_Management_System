package com.example.Smart_Inventory_Management.dto.medicine;


import java.util.List;

public record PageResponse<T>(List<T> content, int page, int size,
                              long totalElements, int totalPages) {
}

package com.example.Smart_Inventory_Management.dto.auth;


import com.example.Smart_Inventory_Management.entity.Role;

import jakarta.validation.constraints.*;

public record RegisterRequest(
        @NotBlank @Size(min = 3, max = 50)
        @Pattern(regexp = "^[A-Za-z0-9._-]+$", message = "Use letters, numbers, . _ - only")
        String username,
        @NotBlank @Size(min = 8, max = 72) String password,
        @NotBlank @Size(max = 100) String fullName,
        @NotNull(message = "Please select a role") Role role) {
}
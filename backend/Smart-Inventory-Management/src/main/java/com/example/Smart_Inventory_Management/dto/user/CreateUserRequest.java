package com.example.Smart_Inventory_Management.dto.user;

import com.example.Smart_Inventory_Management.entity.Role;

import jakarta.validation.constraints.*;

public record CreateUserRequest(
        @NotBlank @Size(min = 3, max = 50)
        @Pattern(regexp = "^[A-Za-z0-9._-]+$", message = "Use letters, numbers, . _ - only")
        String username,
        @NotBlank @Size(min = 8, max = 72) String password,
        @NotBlank @Size(max = 100) String fullName,
        @NotNull Role role) {
}

package com.example.Smart_Inventory_Management.dto.user;

import com.example.Smart_Inventory_Management.entity.Role;

import jakarta.validation.constraints.NotNull;

public record UpdateUserRequest(@NotNull Role role, @NotNull Boolean enabled) {
}

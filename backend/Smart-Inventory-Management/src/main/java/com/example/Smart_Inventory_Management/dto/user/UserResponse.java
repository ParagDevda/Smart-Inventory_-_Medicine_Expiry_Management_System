package com.example.Smart_Inventory_Management.dto.user;

import java.time.Instant;

import com.example.Smart_Inventory_Management.entity.Role;

public record UserResponse(Long id, String username, String fullName,
                           Role role, boolean enabled, Instant createdAt) {
}

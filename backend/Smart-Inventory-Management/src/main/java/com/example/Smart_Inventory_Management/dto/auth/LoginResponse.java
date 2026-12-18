package com.example.Smart_Inventory_Management.dto.auth;

import java.time.Instant;

import com.example.Smart_Inventory_Management.entity.Role;


public record LoginResponse(String token, Instant expiresAt,
                            String username, String fullName, Role role) {
}
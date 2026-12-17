package com.example.Smart_Inventory_Management.dto.auth;

import java.time.Instant;

public record LoginResponse(String token, Instant expiresAt) {
}
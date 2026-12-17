package com.example.Smart_Inventory_Management.controller;


import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import com.example.Smart_Inventory_Management.dto.auth.LoginRequest;
import com.example.Smart_Inventory_Management.dto.auth.LoginResponse;
import com.example.Smart_Inventory_Management.service.AuthService;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }
}

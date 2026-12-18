package com.example.Smart_Inventory_Management.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.example.Smart_Inventory_Management.dto.auth.LoginRequest;
import com.example.Smart_Inventory_Management.dto.auth.LoginResponse;
import com.example.Smart_Inventory_Management.dto.auth.MessageResponse;
import com.example.Smart_Inventory_Management.dto.auth.RegisterRequest;
import com.example.Smart_Inventory_Management.service.AuthService;
import com.example.Smart_Inventory_Management.service.UserService;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final UserService userService;

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public MessageResponse register(@Valid @RequestBody RegisterRequest request) {
        return userService.register(request);
    }
}
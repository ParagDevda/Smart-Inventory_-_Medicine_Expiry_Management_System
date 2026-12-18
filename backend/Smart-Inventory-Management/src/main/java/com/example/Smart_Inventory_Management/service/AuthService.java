package com.example.Smart_Inventory_Management.service;


import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import com.example.Smart_Inventory_Management.dto.auth.LoginRequest;
import com.example.Smart_Inventory_Management.dto.auth.LoginResponse;
import com.example.Smart_Inventory_Management.exception.ResourceNotFoundException;
import com.example.Smart_Inventory_Management.repository.AdminRepository;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final AdminRepository adminRepository;
    private final TokenService tokenService;

    public LoginResponse login(LoginRequest request) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.username(), request.password()));

        return tokenService.createToken(adminRepository.findByUsername(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found")));
    }
}

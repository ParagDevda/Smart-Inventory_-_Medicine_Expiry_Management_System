package com.example.Smart_Inventory_Management.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.example.Smart_Inventory_Management.entity.Admin;
import com.example.Smart_Inventory_Management.repository.AdminRepository;

@Service
@RequiredArgsConstructor
public class AdminDetailsService implements UserDetailsService {

    private final AdminRepository repository;

    @Override
    public UserDetails loadUserByUsername(String username) {
        Admin admin = repository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("Admin not found"));

        return User.withUsername(admin.getUsername())
        .password(admin.getPasswordHash())
        .roles(admin.getRole().name())
        .disabled(!admin.isEnabled())
        .build();
    }
}

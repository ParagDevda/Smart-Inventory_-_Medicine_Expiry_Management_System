package com.example.Smart_Inventory_Management.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.example.Smart_Inventory_Management.entity.Admin;
import com.example.Smart_Inventory_Management.entity.Role;
import com.example.Smart_Inventory_Management.repository.AdminRepository;

@Component
public class AdminSeeder implements ApplicationRunner {

    private final AdminRepository repository;
    private final PasswordEncoder encoder;
    private final String username;
    private final String password;

    public AdminSeeder(AdminRepository repository,
                       PasswordEncoder encoder,
                       @Value("${app.admin.username}") String username,
                       @Value("${app.admin.password}") String password) {
        this.repository = repository;
        this.encoder = encoder;
        this.username = username;
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (repository.existsByUsername(username)) {
            return;
        }
        Admin admin = new Admin();
        admin.setRole(Role.ADMIN);
        admin.setFullName("Administrator");
        admin.setUsername(username);
        admin.setPasswordHash(encoder.encode(password));
        repository.save(admin);
    }
}

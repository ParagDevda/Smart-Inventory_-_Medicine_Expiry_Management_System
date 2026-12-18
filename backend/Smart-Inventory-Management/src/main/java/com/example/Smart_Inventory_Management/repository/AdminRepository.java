package com.example.Smart_Inventory_Management.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.Smart_Inventory_Management.entity.Admin;

import java.util.Optional;

public interface AdminRepository extends JpaRepository<Admin, Long> {

    Optional<Admin> findByUsername(String username);

    boolean existsByUsername(String username);

    boolean existsByUsernameIgnoreCase(String username);
}

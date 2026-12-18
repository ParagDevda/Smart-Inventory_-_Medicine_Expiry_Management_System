package com.example.Smart_Inventory_Management.service;


import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.Smart_Inventory_Management.dto.auth.MessageResponse;
import com.example.Smart_Inventory_Management.dto.auth.RegisterRequest;
import com.example.Smart_Inventory_Management.dto.user.CreateUserRequest;
import com.example.Smart_Inventory_Management.dto.user.UpdateUserRequest;
import com.example.Smart_Inventory_Management.dto.user.UserResponse;
import com.example.Smart_Inventory_Management.entity.Admin;
import com.example.Smart_Inventory_Management.entity.Role;
import com.example.Smart_Inventory_Management.exception.BadRequestException;
import com.example.Smart_Inventory_Management.exception.DuplicateResourceException;
import com.example.Smart_Inventory_Management.exception.OperationNotAllowedException;
import com.example.Smart_Inventory_Management.exception.ResourceNotFoundException;
import com.example.Smart_Inventory_Management.repository.AdminRepository;

import com.example.Smart_Inventory_Management.entity.Admin;
import com.example.Smart_Inventory_Management.entity.Role;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional
public class UserService {

    private final AdminRepository repository;
    private final PasswordEncoder encoder;

    private static final Set<Role> SELF_REGISTER_ROLES = Set.of(Role.PHARMACIST, Role.CASHIER);

/** Public sign-up: the chosen role is a request, and the account stays disabled until approved. */
public MessageResponse register(RegisterRequest r) {
    if (!SELF_REGISTER_ROLES.contains(r.role())) {
        throw new BadRequestException("This role cannot be selected during registration");
    }
    save(r.username(), r.password(), r.fullName(), r.role(), false);
    return new MessageResponse("Registration received for the " + r.role()
            + " role. An admin must approve your account before you can log in.");
}

    public UserResponse create(CreateUserRequest r) {
        return toResponse(save(r.username(), r.password(), r.fullName(), r.role(), true));
    }

    @Transactional(readOnly = true)
    public List<UserResponse> list() {
        return repository.findAll(Sort.by("id")).stream().map(this::toResponse).toList();
    }

    public UserResponse update(Long id, UpdateUserRequest r, String currentUsername) {
        Admin user = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        boolean isSelf = user.getUsername().equals(currentUsername);
        if (isSelf && (r.role() != user.getRole() || !r.enabled())) {
            throw new OperationNotAllowedException(
                    "You cannot change your own role or disable your own account");
        }
        user.setRole(r.role());
        user.setEnabled(r.enabled());
        return toResponse(user);
    }

    private Admin save(String username, String password, String fullName,
                       Role role, boolean enabled) {
        String name = username.trim();
        if (repository.existsByUsernameIgnoreCase(name)) {
            throw new DuplicateResourceException("Username is already taken");
        }
        Admin user = new Admin();
        user.setUsername(name);
        user.setPasswordHash(encoder.encode(password));
        user.setFullName(fullName.trim());
        user.setRole(role);
        user.setEnabled(enabled);
        return repository.save(user);
    }

    private UserResponse toResponse(Admin u) {
        return new UserResponse(u.getId(), u.getUsername(), u.getFullName(),
                u.getRole(), u.isEnabled(), u.getCreatedAt());
    }
}

package com.researchnest.research_nest.service;

import com.researchnest.research_nest.dto.AuthResponse;
import com.researchnest.research_nest.dto.LoginRequest;
import com.researchnest.research_nest.dto.RegisterRequest;
import com.researchnest.research_nest.model.User;
import com.researchnest.research_nest.repository.UserRepository;
import com.researchnest.research_nest.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor  // Lombok auto-generates constructor for all final fields
public class AuthService {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    public AuthResponse login(LoginRequest request) {

        // Step 1: Find user by email
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Step 2: Check if account is active
        if (!user.getIsActive()) {
            throw new RuntimeException("Account is deactivated");
        }

        // Step 3: Check if password matches the stored hash
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new RuntimeException("Invalid password");
        }

        // Step 4: Generate JWT token
        String token = jwtService.generateToken(user.getEmail(), user.getRole().name());

        // Step 5: Return token + user info
        return new AuthResponse(token, user.getRole().name(), user.getEmail(), "Login successful");
    }

    public AuthResponse register(RegisterRequest request, User.Role role) {

        // Check if email already exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        // Create new user with hashed password
        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .isActive(true)
                .build();

        userRepository.save(user);

        String token = jwtService.generateToken(user.getEmail(), user.getRole().name());
        return new AuthResponse(token, user.getRole().name(), user.getEmail(), "Registration successful");
    }
}
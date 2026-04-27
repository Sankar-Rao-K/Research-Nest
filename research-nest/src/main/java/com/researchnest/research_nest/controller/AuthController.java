package com.researchnest.research_nest.controller;

import com.researchnest.research_nest.dto.AuthResponse;
import com.researchnest.research_nest.dto.LoginRequest;
import com.researchnest.research_nest.dto.RegisterRequest;
import com.researchnest.research_nest.model.User;
import com.researchnest.research_nest.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/register/staff")
    public ResponseEntity<AuthResponse> registerStaff(
            @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(
                authService.register(request, User.Role.STAFF)
        );
    }

    @PostMapping("/register/student")
    public ResponseEntity<AuthResponse> registerStudent(
            @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(
                authService.register(request, User.Role.STUDENT)
        );
    }
}
package com.researchnest.research_nest.controller;

import com.researchnest.research_nest.dto.*;
import com.researchnest.research_nest.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> getMyProfile(
            @AuthenticationPrincipal String email) {
        return ResponseEntity.ok(userService.getMyProfile(email));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserProfileResponse>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserProfileResponse> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    // ── List all students — staff and admin can access ──────────────────────
    @GetMapping("/students")
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ResponseEntity<List<UserProfileResponse>> getAllStudents() {
        return ResponseEntity.ok(userService.getAllStudents());
    }

    // ── Create staff ─────────────────────────────────────────────────────────
    @PostMapping("/staff")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserProfileResponse> createStaff(
            @RequestBody CreateStaffRequest request) {
        return ResponseEntity.ok(userService.createStaff(request));
    }

    // ── Create single student ─────────────────────────────────────────────────
    @PostMapping("/students")
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ResponseEntity<UserProfileResponse> createStudent(
            @RequestBody CreateStudentRequest request,
            @AuthenticationPrincipal String staffEmail) {
        return ResponseEntity.ok(userService.createStudent(request, staffEmail));
    }

    // ── Bulk student upload from Excel ────────────────────────────────────────
    // The frontend now parses the Excel and sends individual POST /students calls,
    // so this endpoint is a convenience passthrough for server-side bulk if needed.
    // The frontend approach (parse in JS, loop POST) is already implemented above.

    // ── Update student personal data ──────────────────────────────────────────
    @PutMapping("/students/{studentId}")
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ResponseEntity<UserProfileResponse> updateStudentData(
            @PathVariable Long studentId,
            @RequestBody UpdateStudentRequest request) {
        return ResponseEntity.ok(userService.updateStudentData(studentId, request));
    }

    @PutMapping("/me")
    public ResponseEntity<UserProfileResponse> updateMyProfile(
            @RequestBody UpdateProfileRequest request,
            @AuthenticationPrincipal String email) {
        return ResponseEntity.ok(userService.updateProfile(email, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deactivateUser(@PathVariable Long id) {
        userService.deactivateUser(id);
        return ResponseEntity.ok("User deactivated successfully");
    }

    @PutMapping("/{id}/reactivate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> reactivateUser(@PathVariable Long id) {
        userService.reactivateUser(id);
        return ResponseEntity.ok("User reactivated successfully");
    }
}
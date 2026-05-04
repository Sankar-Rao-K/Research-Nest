package com.researchnest.research_nest.controller;

import com.researchnest.research_nest.dto.DashboardResponse;
import com.researchnest.research_nest.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation
        .AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DashboardResponse> adminDashboard() {
        return ResponseEntity.ok(
                dashboardService.getAdminDashboard());
    }

    @GetMapping("/staff")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<DashboardResponse> staffDashboard(
            @AuthenticationPrincipal String email) {
        return ResponseEntity.ok(
                dashboardService.getStaffDashboard(email));
    }

    @GetMapping("/student")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<DashboardResponse> studentDashboard(
            @AuthenticationPrincipal String email) {
        return ResponseEntity.ok(
                dashboardService.getStudentDashboard(email));
    }
}
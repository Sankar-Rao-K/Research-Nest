package com.researchnest.research_nest.controller;

import com.researchnest.research_nest.dto.CertificationResponse;
import com.researchnest.research_nest.service.CertificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation
        .AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/certifications")
@RequiredArgsConstructor
public class CertificationController {

    private final CertificationService certificationService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ResponseEntity<List<CertificationResponse>> getAll() {
        return ResponseEntity.ok(
                certificationService.getAllCertifications());
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<CertificationResponse>> getMine(
            @AuthenticationPrincipal String email) {
        return ResponseEntity.ok(
                certificationService.getMyCertifications(email));
    }

    @GetMapping("/status/{status}")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public ResponseEntity<List<CertificationResponse>> getByStatus(
            @PathVariable String status) {
        return ResponseEntity.ok(
                certificationService.getCertsByStatus(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CertificationResponse> getById(
            @PathVariable Long id) {
        return ResponseEntity.ok(
                certificationService.getCertById(id));
    }

    @PutMapping("/{id}/endorse")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<CertificationResponse> endorse(
            @PathVariable Long id,
            @AuthenticationPrincipal String staffEmail) {
        return ResponseEntity.ok(
                certificationService.endorseCertification(
                        id, staffEmail));
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CertificationResponse> approve(
            @PathVariable Long id,
            @AuthenticationPrincipal String adminEmail) {
        return ResponseEntity.ok(
                certificationService.approveCertification(
                        id, adminEmail));
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CertificationResponse> reject(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal String adminEmail) {
        return ResponseEntity.ok(
                certificationService.rejectCertification(
                        id, body.get("reason"), adminEmail));
    }
}
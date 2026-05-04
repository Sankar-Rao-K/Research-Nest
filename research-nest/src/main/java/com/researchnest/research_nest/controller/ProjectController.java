package com.researchnest.research_nest.controller;

import com.researchnest.research_nest.dto.*;
import com.researchnest.research_nest.service.CertificationService;
import com.researchnest.research_nest.service.ProjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation
        .AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;
    private final CertificationService certificationService;

    @GetMapping
    public ResponseEntity<List<ProjectResponse>> getProjects(
            @AuthenticationPrincipal String email) {
        return ResponseEntity.ok(
                projectService.getProjects(email));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjectResponse> getProjectById(
            @PathVariable Long id) {
        return ResponseEntity.ok(
                projectService.getProjectById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<ProjectResponse> createProject(
            @RequestBody CreateProjectRequest request,
            @AuthenticationPrincipal String staffEmail) {
        return ResponseEntity.ok(
                projectService.createProject(request, staffEmail));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ResponseEntity<ProjectResponse> updateStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @AuthenticationPrincipal String email) {
        ProjectResponse response =
                projectService.updateStatus(id, status, email);
        // Auto-generate certs when project is COMPLETED
        if ("COMPLETED".equals(status.toUpperCase())) {
            certificationService.autoGenerateCertifications(id);
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/members")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<ProjectResponse> assignMember(
            @PathVariable Long id,
            @RequestBody AssignMemberRequest request) {
        return ResponseEntity.ok(
                projectService.assignMember(id, request));
    }

    @DeleteMapping("/{id}/members/{studentId}")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<ProjectResponse> removeMember(
            @PathVariable Long id,
            @PathVariable Long studentId) {
        return ResponseEntity.ok(
                projectService.removeMember(id, studentId));
    }

    @PutMapping("/{id}/members/{studentId}/marks")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<ProjectResponse> allocateMarks(
            @PathVariable Long id,
            @PathVariable Long studentId,
            @RequestBody AllocateMarksRequest request) {
        return ResponseEntity.ok(
                projectService.allocateMarks(id, studentId, request));
    }
}
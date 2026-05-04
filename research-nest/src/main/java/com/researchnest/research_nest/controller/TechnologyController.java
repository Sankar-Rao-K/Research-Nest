package com.researchnest.research_nest.controller;

import com.researchnest.research_nest.dto.*;
import com.researchnest.research_nest.service.TechnologyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation
        .AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/technologies")
@RequiredArgsConstructor
public class TechnologyController {

    private final TechnologyService technologyService;

    @GetMapping
    public ResponseEntity<List<TechnologyResponse>> getAll() {
        return ResponseEntity.ok(
                technologyService.getAllTechnologies());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TechnologyResponse> create(
            @RequestBody CreateTechnologyRequest request,
            @AuthenticationPrincipal String adminEmail) {
        return ResponseEntity.ok(
                technologyService.createTechnology(request, adminEmail));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TechnologyResponse> update(
            @PathVariable Long id,
            @RequestBody CreateTechnologyRequest request) {
        return ResponseEntity.ok(
                technologyService.updateTechnology(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> delete(@PathVariable Long id) {
        technologyService.deleteTechnology(id);
        return ResponseEntity.ok("Technology deleted");
    }

    @GetMapping("/score-summary")
    public ResponseEntity<TechScoreResponse> getScore() {
        return ResponseEntity.ok(technologyService.getTechScore());
    }
}
package com.researchnest.research_nest.service;

import com.researchnest.research_nest.dto.*;
import com.researchnest.research_nest.model.*;
import com.researchnest.research_nest.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TechnologyService {

    private final TechnologyRepository technologyRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    public List<TechnologyResponse> getAllTechnologies() {
        return technologyRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public TechnologyResponse createTechnology(
            CreateTechnologyRequest req, String adminEmail) {
        if (technologyRepository.existsByName(req.getName()))
            throw new RuntimeException(
                    "Technology already exists: " + req.getName());

        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Technology tech = Technology.builder()
                .name(req.getName())
                .category(req.getCategory())
                .scoreWeight(req.getScoreWeight() != null
                        ? req.getScoreWeight() : 5)
                .createdBy(admin)
                .build();
        technologyRepository.save(tech);
        return toResponse(tech);
    }

    @Transactional
    public TechnologyResponse updateTechnology(Long id,
                                               CreateTechnologyRequest req) {
        Technology tech = technologyRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Technology not found"));

        if (req.getName() != null) tech.setName(req.getName());
        if (req.getCategory() != null)
            tech.setCategory(req.getCategory());
        if (req.getScoreWeight() != null) {
            if (req.getScoreWeight() < 1 ||
                    req.getScoreWeight() > 10)
                throw new RuntimeException(
                        "Score weight must be between 1 and 10");
            tech.setScoreWeight(req.getScoreWeight());
        }
        technologyRepository.save(tech);
        return toResponse(tech);
    }

    @Transactional
    public void deleteTechnology(Long id) {
        Technology tech = technologyRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Technology not found"));

        boolean inUse = projectRepository.findAll().stream()
                .anyMatch(p -> p.getTechnologies().contains(tech));

        if (inUse)
            throw new RuntimeException(
                    "Cannot delete: technology is used in projects");

        technologyRepository.delete(tech);
    }

    public TechScoreResponse getTechScore() {
        List<Technology> all = technologyRepository.findAll();
        List<Project> projects = projectRepository.findAll();

        List<TechScoreResponse.TechContribution> breakdown =
                all.stream().map(t -> {
                    long usage = projects.stream()
                            .filter(p -> p.getTechnologies().contains(t))
                            .count();
                    int contribution = (int)(usage * t.getScoreWeight());
                    return TechScoreResponse.TechContribution.builder()
                            .techId(t.getTechId()).name(t.getName())
                            .category(t.getCategory())
                            .scoreWeight(t.getScoreWeight())
                            .usageCount(usage)
                            .contribution(contribution).build();
                }).collect(Collectors.toList());

        int totalScore = breakdown.stream()
                .mapToInt(TechScoreResponse.TechContribution
                        ::getContribution)
                .sum();

        return TechScoreResponse.builder()
                .universityTechScore(totalScore)
                .totalTechnologies(all.size())
                .breakdown(breakdown).build();
    }

    private TechnologyResponse toResponse(Technology t) {
        return TechnologyResponse.builder()
                .techId(t.getTechId()).name(t.getName())
                .category(t.getCategory())
                .scoreWeight(t.getScoreWeight()).build();
    }
}
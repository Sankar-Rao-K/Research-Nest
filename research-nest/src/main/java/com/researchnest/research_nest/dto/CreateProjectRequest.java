package com.researchnest.research_nest.dto;
import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class CreateProjectRequest {
    private String title;
    private String description;
    private String domain;
    private LocalDate startDate;
    private LocalDate endDate;
    private List<Long> technologyIds;
}
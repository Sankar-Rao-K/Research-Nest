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

    // No manual technologyIds — auto-detected from files
    private List<Long> studentIds;
    private Long leaderId;

    // Per-student domain role assignments
    private List<MemberDomainEntry> memberDomains;

    @Data
    public static class MemberDomainEntry {
        private Long studentId;
        private String domainRole;
    }
}
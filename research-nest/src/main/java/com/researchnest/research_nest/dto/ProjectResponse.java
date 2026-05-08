package com.researchnest.research_nest.dto;

import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectResponse {

    private Long projectId;
    private String title;
    private String description;
    private String domain;
    private String status;
    private LocalDate startDate;
    private LocalDate endDate;
    private LocalDateTime createdAt;
    private Long staffId;
    private String staffName;
    private List<TechInfo> technologies;
    private List<MemberInfo> members;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TechInfo {
        private Long techId;
        private String name;
        private String category;
        private Double scoreWeight;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MemberInfo {
        private Long memberId;
        private Long studentId;
        private String studentName;
        private String enrollmentNo;
        private String role;
        private String domainRole;       // NEW
        private Integer assessment1Marks; // NEW
        private Integer assessment2Marks; // NEW
        private Integer marks;            // computed total
    }
}
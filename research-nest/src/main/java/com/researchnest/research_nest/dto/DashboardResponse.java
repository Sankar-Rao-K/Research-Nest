package com.researchnest.research_nest.dto;
import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {

    // Admin dashboard fields
    private Long totalStudents;
    private Long totalStaff;
    private Long totalProjects;
    private Long activeProjects;
    private Long completedProjects;
    private Long pendingCertifications;
    private Long approvedCertifications;
    private Integer universityTechScore;

    // Staff dashboard fields
    private List<ProjectSummary> myProjects;
    private Long myStudents;
    private Long pendingMarks;
    private Long pendingEndorsements;

    // Student dashboard fields
    private List<ProjectSummary> assignedProjects;
    private Long myFiles;
    private Long myCertifications;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProjectSummary {
        private Long projectId;
        private String title;
        private String status;
        private String domain;
    }
}
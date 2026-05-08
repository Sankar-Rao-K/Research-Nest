package com.researchnest.research_nest.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "project_members")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long memberId;

    @ManyToOne
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private Role role = Role.MEMBER;

    // Domain work assigned to this member (e.g. Frontend, Backend, Testing…)
    private String domainRole;

    // Two-assessment marks system (each out of 50, total = 100)
    private Integer assessment1Marks;
    private Integer assessment2Marks;

    // Keep for backward compat — computed total
    public Integer getMarks() {
        if (assessment1Marks == null && assessment2Marks == null) return null;
        return (assessment1Marks != null ? assessment1Marks : 0)
                + (assessment2Marks != null ? assessment2Marks : 0);
    }

    public enum Role {
        LEADER, MEMBER
    }
}
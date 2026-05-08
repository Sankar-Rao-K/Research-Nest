package com.researchnest.research_nest.dto;
import lombok.Data;

@Data
public class AssignMemberRequest {
    private Long studentId;
    private String role;      // "LEADER" or "MEMBER"
    private String domainRole; // e.g. "Frontend", "Backend"
}
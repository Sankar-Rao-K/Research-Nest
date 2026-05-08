package com.researchnest.research_nest.dto;
import lombok.Data;

@Data
public class AllocateMarksRequest {
    private Integer assessment1Marks;
    private Integer assessment2Marks;
    // Keep for backward compat
    private Integer marks;
}
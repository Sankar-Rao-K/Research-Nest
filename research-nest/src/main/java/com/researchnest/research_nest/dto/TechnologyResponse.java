package com.researchnest.research_nest.dto;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TechnologyResponse {
    private Long techId;
    private String name;
    private String category;
    private Integer scoreWeight;
    private Long usageCount;
}
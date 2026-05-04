package com.researchnest.research_nest.dto;
import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TechScoreResponse {
    private Integer universityTechScore;
    private Integer totalTechnologies;
    private List<TechContribution> breakdown;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TechContribution {
        private Long techId;
        private String name;
        private String category;
        private Integer scoreWeight;
        private Long usageCount;
        private Integer contribution;
    }
}
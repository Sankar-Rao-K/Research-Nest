package com.researchnest.research_nest.dto;
import lombok.Data;

@Data
public class CreateTechnologyRequest {
    private String name;
    private String category;
    private Integer scoreWeight;
}
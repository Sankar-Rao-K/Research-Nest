package com.researchnest.research_nest.dto;
import lombok.Data;

@Data
public class UpdateProfileRequest {
    private String fullName;
    private String phone;
    private String profileImage;
}
package com.researchnest.research_nest.dto;
import lombok.Data;

@Data
public class CreateStaffRequest {
    private String email;
    private String password;
    private String fullName;
    private String department;
    private String designation;
    private String phone;
}
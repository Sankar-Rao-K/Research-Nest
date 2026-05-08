package com.researchnest.research_nest.dto;

import lombok.Data;

@Data
public class UpdateStudentRequest {

    private String fullName;

    private String department;

    private Integer yearOfStudy;

    private String phone;
}
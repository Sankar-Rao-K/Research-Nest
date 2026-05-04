package com.researchnest.research_nest.dto;
import lombok.Data;

@Data
public class CreateStudentRequest {
    private String email;
    private String password;
    private String fullName;
    private String enrollmentNo;
    private String department;
    private Integer yearOfStudy;
    private String phone;
}
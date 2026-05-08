package com.researchnest.research_nest.dto;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileResponse {
    private Long userId;
    private String email;
    private String role;
    private Boolean isActive;
    private String fullName;
    private String phone;
    private String department;
    private String designation;
    private String enrollmentNo;
    private Integer yearOfStudy;
    private String profileImage;
    private Long studentId;
}
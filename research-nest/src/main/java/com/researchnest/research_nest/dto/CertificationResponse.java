package com.researchnest.research_nest.dto;
import lombok.*;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CertificationResponse {
    private Long certId;
    private String certUniqueId;
    private String status;
    private Long studentId;
    private String studentName;
    private String enrollmentNo;
    private Long projectId;
    private String projectTitle;
    private String endorsedBy;
    private String approvedBy;
    private String rejectionReason;
    private LocalDateTime issuedAt;
    private LocalDateTime createdAt;
    private String pdfPath;
}
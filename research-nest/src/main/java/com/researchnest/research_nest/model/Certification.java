package com.researchnest.research_nest.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "certifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Certification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long certId;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private Status status = Status.PENDING;

    private String certUniqueId;

    @ManyToOne
    @JoinColumn(name = "endorsed_by")
    private Staff endorsedBy;

    @ManyToOne
    @JoinColumn(name = "approved_by")
    private Admin approvedBy;

    private String pdfPath;
    private String rejectionReason;
    private LocalDateTime issuedAt;

    @Column(updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public enum Status {
        PENDING, ENDORSED, APPROVED, REJECTED, ISSUED
    }
}
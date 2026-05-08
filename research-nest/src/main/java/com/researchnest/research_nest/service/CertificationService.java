package com.researchnest.research_nest.service;

import com.researchnest.research_nest.dto.CertificationResponse;
import com.researchnest.research_nest.model.*;
import com.researchnest.research_nest.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CertificationService {

    private final CertificationRepository certificationRepository;
    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository memberRepository;
    private final StudentRepository studentRepository;
    private final StaffRepository staffRepository;
    private final AdminRepository adminRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    // Auto-generate certs when project is marked COMPLETED
    @Transactional
    public void autoGenerateCertifications(Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() ->
                        new RuntimeException("Project not found"));

        List<ProjectMember> members =
                memberRepository.findByProject(project);

        for (ProjectMember member : members) {
            boolean exists = certificationRepository
                    .findByStudentAndProject(
                            member.getStudent(), project).isPresent();

            if (!exists) {
                String uniqueId = "RN-" +
                        LocalDateTime.now().getYear() + "-" +
                        UUID.randomUUID().toString()
                                .substring(0, 8).toUpperCase();

                Certification cert = Certification.builder()
                        .student(member.getStudent())
                        .project(project)
                        .status(Certification.Status.PENDING)
                        .certUniqueId(uniqueId)
                        .build();
                certificationRepository.save(cert);
            }
        }
    }

    public List<CertificationResponse> getAllCertifications() {
        return certificationRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<CertificationResponse> getCertsByStatus(
            String status) {
        Certification.Status s =
                Certification.Status.valueOf(status.toUpperCase());
        return certificationRepository.findByStatus(s).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<CertificationResponse> getMyCertifications(
            String studentEmail) {
        Student student = studentRepository
                .findByUser_Email(studentEmail)
                .orElseThrow(() ->
                        new RuntimeException("Student not found"));
        return certificationRepository.findByStudent(student)
                .stream().map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public CertificationResponse endorseCertification(
            Long certId, String staffEmail) {
        Certification cert = certificationRepository.findById(certId)
                .orElseThrow(() ->
                        new RuntimeException("Certification not found"));

        if (cert.getStatus() != Certification.Status.PENDING)
            throw new RuntimeException(
                    "Only PENDING certs can be endorsed");

        Staff staff = staffRepository.findByUser_Email(staffEmail)
                .orElseThrow(() ->
                        new RuntimeException("Staff not found"));

        cert.setStatus(Certification.Status.ENDORSED);
        cert.setEndorsedBy(staff);
        certificationRepository.save(cert);

        // Notify all admins that a cert is ready for approval
        notificationService.notifyAllAdmins(
                "Certificate endorsed for " + cert.getStudent().getFullName() +
                        " — project: " + cert.getProject().getTitle() + ". Awaiting your approval.",
                "/admin/certifications"
        );
        return toResponse(cert);
    }

    @Transactional
    public CertificationResponse approveCertification(
            Long certId, String adminEmail) {
        Certification cert = certificationRepository.findById(certId)
                .orElseThrow(() ->
                        new RuntimeException("Certification not found"));

        if (cert.getStatus() != Certification.Status.ENDORSED)
            throw new RuntimeException(
                    "Only ENDORSED certs can be approved");

        Admin admin = adminRepository.findByUser_Email(adminEmail)
                .orElseThrow(() ->
                        new RuntimeException("Admin not found"));

        cert.setStatus(Certification.Status.APPROVED);
        cert.setApprovedBy(admin);
        cert.setIssuedAt(LocalDateTime.now());
        certificationRepository.save(cert);
        return toResponse(cert);
    }

    @Transactional
    public CertificationResponse rejectCertification(
            Long certId, String reason, String adminEmail) {
        Certification cert = certificationRepository.findById(certId)
                .orElseThrow(() ->
                        new RuntimeException("Certification not found"));

        cert.setStatus(Certification.Status.REJECTED);
        cert.setRejectionReason(reason);
        certificationRepository.save(cert);
        return toResponse(cert);
    }

    public CertificationResponse getCertById(Long certId) {
        return toResponse(certificationRepository.findById(certId)
                .orElseThrow(() ->
                        new RuntimeException("Certification not found")));
    }

    private CertificationResponse toResponse(Certification c) {
        return CertificationResponse.builder()
                .certId(c.getCertId())
                .certUniqueId(c.getCertUniqueId())
                .status(c.getStatus().name())
                .studentId(c.getStudent().getStudentId())
                .studentName(c.getStudent().getFullName())
                .enrollmentNo(c.getStudent().getEnrollmentNo())
                .projectId(c.getProject().getProjectId())
                .projectTitle(c.getProject().getTitle())
                .endorsedBy(c.getEndorsedBy() != null
                        ? c.getEndorsedBy().getFullName() : null)
                .approvedBy(c.getApprovedBy() != null
                        ? c.getApprovedBy().getFullName() : null)
                .rejectionReason(c.getRejectionReason())
                .issuedAt(c.getIssuedAt())
                .createdAt(c.getCreatedAt()).build();
    }
}
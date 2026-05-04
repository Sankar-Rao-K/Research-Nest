package com.researchnest.research_nest.service;

import com.researchnest.research_nest.dto.DashboardResponse;
import com.researchnest.research_nest.model.*;
import com.researchnest.research_nest.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository memberRepository;
    private final CertificationRepository certificationRepository;
    private final StaffRepository staffRepository;
    private final StudentRepository studentRepository;
    private final TechnologyService technologyService;

    public DashboardResponse getAdminDashboard() {
        long totalStudents = userRepository.findAll().stream()
                .filter(u -> u.getRole() == User.Role.STUDENT).count();
        long totalStaff = userRepository.findAll().stream()
                .filter(u -> u.getRole() == User.Role.STAFF).count();

        return DashboardResponse.builder()
                .totalStudents(totalStudents)
                .totalStaff(totalStaff)
                .totalProjects(projectRepository.count())
                .activeProjects(projectRepository
                        .countByStatus(Project.Status.ACTIVE))
                .completedProjects(projectRepository
                        .countByStatus(Project.Status.COMPLETED))
                .pendingCertifications(certificationRepository
                        .countByStatus(Certification.Status.ENDORSED))
                .approvedCertifications(certificationRepository
                        .countByStatus(Certification.Status.APPROVED))
                .universityTechScore(technologyService
                        .getTechScore().getUniversityTechScore())
                .build();
    }

    public DashboardResponse getStaffDashboard(String staffEmail) {
        Staff staff = staffRepository.findByUser_Email(staffEmail)
                .orElseThrow(() ->
                        new RuntimeException("Staff not found"));

        List<Project> myProjects =
                projectRepository.findByCreatedBy(staff);

        List<DashboardResponse.ProjectSummary> summaries =
                myProjects.stream()
                        .map(p -> DashboardResponse.ProjectSummary.builder()
                                .projectId(p.getProjectId())
                                .title(p.getTitle())
                                .status(p.getStatus().name())
                                .domain(p.getDomain()).build())
                        .collect(Collectors.toList());

        long myStudents = studentRepository
                .findByRegisteredBy(staff).size();

        return DashboardResponse.builder()
                .myProjects(summaries)
                .myStudents(myStudents)
                .build();
    }

    public DashboardResponse getStudentDashboard(
            String studentEmail) {
        Student student = studentRepository
                .findByUser_Email(studentEmail)
                .orElseThrow(() ->
                        new RuntimeException("Student not found"));

        List<Project> projects =
                projectRepository.findByMember(student);

        List<DashboardResponse.ProjectSummary> summaries =
                projects.stream()
                        .map(p -> DashboardResponse.ProjectSummary.builder()
                                .projectId(p.getProjectId())
                                .title(p.getTitle())
                                .status(p.getStatus().name())
                                .domain(p.getDomain()).build())
                        .collect(Collectors.toList());

        long myCerts = certificationRepository
                .findByStudent(student).size();

        return DashboardResponse.builder()
                .assignedProjects(summaries)
                .myCertifications(myCerts)
                .build();
    }
}
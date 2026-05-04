package com.researchnest.research_nest.service;

import com.researchnest.research_nest.dto.*;
import com.researchnest.research_nest.model.*;
import com.researchnest.research_nest.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository memberRepository;
    private final TechnologyRepository technologyRepository;
    private final StaffRepository staffRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;

    @Transactional
    public ProjectResponse createProject(
            CreateProjectRequest req, String staffEmail) {
        Staff staff = staffRepository.findByUser_Email(staffEmail)
                .orElseThrow(() -> new RuntimeException(
                        "Staff profile not found"));

        List<Technology> techs = req.getTechnologyIds() == null
                ? List.of()
                : req.getTechnologyIds().stream()
                .map(id -> technologyRepository.findById(id)
                        .orElseThrow(() -> new RuntimeException(
                                "Technology not found: " + id)))
                .collect(Collectors.toList());

        Project project = Project.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .domain(req.getDomain())
                .startDate(req.getStartDate())
                .endDate(req.getEndDate())
                .status(Project.Status.PROPOSED)
                .createdBy(staff)
                .technologies(techs)
                .build();
        projectRepository.save(project);
        return toResponse(project);
    }

    public List<ProjectResponse> getProjects(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        List<Project> projects = switch (user.getRole()) {
            case ADMIN -> projectRepository.findAll();
            case STAFF -> {
                Staff staff = staffRepository.findByUser(user)
                        .orElseThrow(() -> new RuntimeException(
                                "Staff profile not found"));
                yield projectRepository.findByCreatedBy(staff);
            }
            case STUDENT -> {
                Student student = studentRepository.findByUser(user)
                        .orElseThrow(() -> new RuntimeException(
                                "Student profile not found"));
                yield projectRepository.findByMember(student);
            }
        };
        return projects.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public ProjectResponse getProjectById(Long id) {
        return toResponse(projectRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Project not found")));
    }

    @Transactional
    public ProjectResponse updateStatus(Long projectId,
                                        String newStatus, String email) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() ->
                        new RuntimeException("Project not found"));

        Project.Status next;
        try {
            next = Project.Status.valueOf(newStatus.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid status: " + newStatus);
        }

        if (!project.getStatus().canTransitionTo(next))
            throw new RuntimeException(
                    "Cannot transition from " + project.getStatus() +
                            " to " + next);

        project.setStatus(next);
        projectRepository.save(project);
        return toResponse(project);
    }

    @Transactional
    public ProjectResponse assignMember(Long projectId,
                                        AssignMemberRequest req) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() ->
                        new RuntimeException("Project not found"));
        Student student = studentRepository.findById(req.getStudentId())
                .orElseThrow(() ->
                        new RuntimeException("Student not found"));

        if (memberRepository.existsByProjectAndStudent(
                project, student))
            throw new RuntimeException(
                    "Student is already a project member");

        ProjectMember.Role memberRole;
        try {
            memberRole = ProjectMember.Role.valueOf(
                    req.getRole().toUpperCase());
        } catch (Exception e) {
            memberRole = ProjectMember.Role.MEMBER;
        }

        if (memberRole == ProjectMember.Role.LEADER) {
            memberRepository.findByProject(project).stream()
                    .filter(m -> m.getRole() ==
                            ProjectMember.Role.LEADER)
                    .forEach(m -> {
                        m.setRole(ProjectMember.Role.MEMBER);
                        memberRepository.save(m);
                    });
        }

        ProjectMember member = ProjectMember.builder()
                .project(project).student(student)
                .role(memberRole).build();
        memberRepository.save(member);
        return toResponse(project);
    }

    @Transactional
    public ProjectResponse removeMember(Long projectId,
                                        Long studentId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() ->
                        new RuntimeException("Project not found"));
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() ->
                        new RuntimeException("Student not found"));
        ProjectMember member = memberRepository
                .findByProjectAndStudent(project, student)
                .orElseThrow(() -> new RuntimeException(
                        "Student is not a member"));

        if (member.getRole() == ProjectMember.Role.LEADER)
            throw new RuntimeException(
                    "Cannot remove Project Leader");

        memberRepository.delete(member);
        return toResponse(project);
    }

    @Transactional
    public ProjectResponse allocateMarks(Long projectId,
                                         Long studentId, AllocateMarksRequest req) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() ->
                        new RuntimeException("Project not found"));
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() ->
                        new RuntimeException("Student not found"));
        ProjectMember member = memberRepository
                .findByProjectAndStudent(project, student)
                .orElseThrow(() -> new RuntimeException(
                        "Student is not a member"));

        if (req.getMarks() < 0 || req.getMarks() > 100)
            throw new RuntimeException(
                    "Marks must be between 0 and 100");

        member.setMarks(req.getMarks());
        memberRepository.save(member);
        return toResponse(project);
    }

    public ProjectResponse toResponse(Project project) {
        List<ProjectResponse.TechInfo> techs =
                project.getTechnologies().stream()
                        .map(t -> ProjectResponse.TechInfo.builder()
                                .techId(t.getTechId()).name(t.getName())
                                .category(t.getCategory())
                                .scoreWeight(t.getScoreWeight()).build())
                        .collect(Collectors.toList());

        List<ProjectResponse.MemberInfo> members =
                memberRepository.findByProject(project).stream()
                        .map(m -> ProjectResponse.MemberInfo.builder()
                                .memberId(m.getMemberId())
                                .studentId(m.getStudent().getStudentId())
                                .studentName(m.getStudent().getFullName())
                                .enrollmentNo(m.getStudent().getEnrollmentNo())
                                .role(m.getRole().name())
                                .marks(m.getMarks()).build())
                        .collect(Collectors.toList());

        return ProjectResponse.builder()
                .projectId(project.getProjectId())
                .title(project.getTitle())
                .description(project.getDescription())
                .domain(project.getDomain())
                .status(project.getStatus().name())
                .startDate(project.getStartDate())
                .endDate(project.getEndDate())
                .createdAt(project.getCreatedAt())
                .staffId(project.getCreatedBy().getStaffId())
                .staffName(project.getCreatedBy().getFullName())
                .technologies(techs).members(members).build();
    }
}
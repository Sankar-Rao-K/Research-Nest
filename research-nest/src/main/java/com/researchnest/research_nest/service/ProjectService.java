package com.researchnest.research_nest.service;

import com.researchnest.research_nest.dto.*;
import com.researchnest.research_nest.model.*;
import com.researchnest.research_nest.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository         projectRepository;
    private final ProjectMemberRepository   memberRepository;
    private final TechnologyRepository      technologyRepository;
    private final StaffRepository           staffRepository;
    private final StudentRepository         studentRepository;
    private final UserRepository            userRepository;

    // Statuses where members can still be added/removed
    private static final Set<Project.Status> MEMBER_EDITABLE_STATUSES = Set.of(
            Project.Status.PROPOSED,
            Project.Status.ACTIVE,
            Project.Status.UNDER_REVIEW
    );

    // ── Create ──────────────────────────────────────────────────────────────
    @Transactional
    public ProjectResponse createProject(CreateProjectRequest req, String staffEmail) {
        Staff staff = staffRepository.findByUser_Email(staffEmail)
                .orElseThrow(() -> new RuntimeException("Staff profile not found"));

        Project project = Project.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .domain(req.getDomain())
                .startDate(req.getStartDate())
                .endDate(req.getEndDate())
                .status(Project.Status.PROPOSED)
                .createdBy(staff)
                .technologies(new ArrayList<>())
                .build();
        projectRepository.save(project);

        Map<Long, String> domainMap = new HashMap<>();
        if (req.getMemberDomains() != null) {
            req.getMemberDomains().forEach(e -> domainMap.put(e.getStudentId(), e.getDomainRole()));
        }

        if (req.getStudentIds() != null) {
            for (Long studentId : req.getStudentIds()) {
                Student student = studentRepository.findById(studentId)
                        .orElseThrow(() -> new RuntimeException("Student not found: " + studentId));
                ProjectMember member = ProjectMember.builder()
                        .project(project)
                        .student(student)
                        .domainRole(domainMap.getOrDefault(studentId, "Member"))
                        .role(req.getLeaderId() != null && req.getLeaderId().equals(studentId)
                                ? ProjectMember.Role.LEADER : ProjectMember.Role.MEMBER)
                        .build();
                memberRepository.save(member);
            }
        }
        return toResponse(project);
    }

    // ── Read ────────────────────────────────────────────────────────────────
    public List<ProjectResponse> getProjects(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Project> projects = switch (user.getRole()) {
            case ADMIN   -> projectRepository.findAll();
            case STAFF   -> {
                Staff staff = staffRepository.findByUser(user)
                        .orElseThrow(() -> new RuntimeException("Staff profile not found"));
                yield projectRepository.findByCreatedBy(staff);
            }
            case STUDENT -> {
                Student student = studentRepository.findByUser(user)
                        .orElseThrow(() -> new RuntimeException("Student profile not found"));
                yield projectRepository.findByMember(student);
            }
        };
        return projects.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public ProjectResponse getProjectById(Long id) {
        return toResponse(projectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Project not found")));
    }

    // ── Delete — admin only ─────────────────────────────────────────────────
    @Transactional
    public void deleteProject(Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        // Remove all members first (FK constraint)
        memberRepository.deleteAll(memberRepository.findByProject(project));
        projectRepository.delete(project);
    }

    // ── Update status ───────────────────────────────────────────────────────
    @Transactional
    public ProjectResponse updateStatus(Long projectId, String newStatus, String email) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        Project.Status next;
        try { next = Project.Status.valueOf(newStatus.toUpperCase()); }
        catch (IllegalArgumentException e) { throw new RuntimeException("Invalid status: " + newStatus); }

        if (!project.getStatus().canTransitionTo(next))
            throw new RuntimeException("Cannot transition from " + project.getStatus() + " to " + next);

        project.setStatus(next);
        projectRepository.save(project);
        return toResponse(project);
    }

    // ── Review request ──────────────────────────────────────────────────────
    @Transactional
    public void sendReviewRequest(Long projectId, String studentEmail) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        Student student = studentRepository.findByUser_Email(studentEmail)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        ProjectMember member = memberRepository.findByProjectAndStudent(project, student)
                .orElseThrow(() -> new RuntimeException("Not a project member"));
        if (member.getRole() != ProjectMember.Role.LEADER)
            throw new RuntimeException("Only the team leader can send a review request");
        // Notification to mentor handled by NotificationService if wired in
    }

    // ── Assign member ────────────────────────────────────────────────────────
    @Transactional
    public ProjectResponse assignMember(Long projectId, AssignMemberRequest req) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        // Allow adding members to ongoing projects too
        if (!MEMBER_EDITABLE_STATUSES.contains(project.getStatus()))
            throw new RuntimeException("Cannot add members to a " + project.getStatus() + " project");

        Student student = studentRepository.findById(req.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found"));

        if (memberRepository.existsByProjectAndStudent(project, student))
            throw new RuntimeException("Student is already a project member");

        ProjectMember.Role memberRole;
        try { memberRole = ProjectMember.Role.valueOf(req.getRole().toUpperCase()); }
        catch (Exception e) { memberRole = ProjectMember.Role.MEMBER; }

        // If assigning new leader, demote existing leader
        if (memberRole == ProjectMember.Role.LEADER) {
            memberRepository.findByProject(project).stream()
                    .filter(m -> m.getRole() == ProjectMember.Role.LEADER)
                    .forEach(m -> { m.setRole(ProjectMember.Role.MEMBER); memberRepository.save(m); });
        }

        ProjectMember member = ProjectMember.builder()
                .project(project)
                .student(student)
                .role(memberRole)
                .domainRole(req.getDomainRole())
                .build();
        memberRepository.save(member);
        return toResponse(project);
    }

    // ── Remove member ────────────────────────────────────────────────────────
    @Transactional
    public ProjectResponse removeMember(Long projectId, Long studentId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        if (!MEMBER_EDITABLE_STATUSES.contains(project.getStatus()))
            throw new RuntimeException("Cannot remove members from a " + project.getStatus() + " project");

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        ProjectMember member = memberRepository.findByProjectAndStudent(project, student)
                .orElseThrow(() -> new RuntimeException("Student is not a member"));

        if (member.getRole() == ProjectMember.Role.LEADER)
            throw new RuntimeException("Cannot remove the Project Leader. Reassign leader first.");

        memberRepository.delete(member);
        return toResponse(project);
    }

    // ── Allocate marks ───────────────────────────────────────────────────────
    @Transactional
    public ProjectResponse allocateMarks(Long projectId, Long studentId, AllocateMarksRequest req) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        ProjectMember member = memberRepository.findByProjectAndStudent(project, student)
                .orElseThrow(() -> new RuntimeException("Student is not a member"));

        if (req.getAssessment1Marks() != null) {
            if (req.getAssessment1Marks() < 0 || req.getAssessment1Marks() > 50)
                throw new RuntimeException("Assessment 1 marks must be 0–50");
            member.setAssessment1Marks(req.getAssessment1Marks());
        }
        if (req.getAssessment2Marks() != null) {
            if (req.getAssessment2Marks() < 0 || req.getAssessment2Marks() > 50)
                throw new RuntimeException("Assessment 2 marks must be 0–50");
            member.setAssessment2Marks(req.getAssessment2Marks());
        }
        memberRepository.save(member);
        return toResponse(project);
    }

    // ── toResponse ───────────────────────────────────────────────────────────
    public ProjectResponse toResponse(Project project) {
        List<ProjectResponse.TechInfo> techs = project.getTechnologies().stream()
                .map(t -> ProjectResponse.TechInfo.builder()
                        .techId(t.getTechId()).name(t.getName())
                        .category(t.getCategory()).scoreWeight(t.getScoreWeight().doubleValue()).build())
                .collect(Collectors.toList());

        List<ProjectResponse.MemberInfo> members = memberRepository.findByProject(project).stream()
                .map(m -> ProjectResponse.MemberInfo.builder()
                        .memberId(m.getMemberId())
                        .studentId(m.getStudent().getStudentId())
                        .studentName(m.getStudent().getFullName())
                        .enrollmentNo(m.getStudent().getEnrollmentNo())
                        .role(m.getRole().name())
                        .domainRole(m.getDomainRole())
                        .assessment1Marks(m.getAssessment1Marks())
                        .assessment2Marks(m.getAssessment2Marks())
                        .marks(m.getMarks())
                        .build())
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
                .technologies(techs)
                .members(members)
                .build();
    }
}
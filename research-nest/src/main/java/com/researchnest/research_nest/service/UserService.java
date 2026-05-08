package com.researchnest.research_nest.service;

import com.researchnest.research_nest.dto.*;
import com.researchnest.research_nest.model.*;
import com.researchnest.research_nest.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository    userRepository;
    private final AdminRepository   adminRepository;
    private final StaffRepository   staffRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder   passwordEncoder;

    public UserProfileResponse getMyProfile(String email) {
        return buildProfile(userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found")));
    }

    public List<UserProfileResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::buildProfile).collect(Collectors.toList());
    }

    public UserProfileResponse getUserById(Long id) {
        return buildProfile(userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found")));
    }

    // ── All students (for dropdowns, add-member, etc.) ───────────────────────
    public List<UserProfileResponse> getAllStudents() {
        return userRepository.findAll().stream()
                .filter(u -> u.getRole() == User.Role.STUDENT && u.getIsActive())
                .map(this::buildProfile)
                .collect(Collectors.toList());
    }

    // ── Create staff ─────────────────────────────────────────────────────────
    @Transactional
    public UserProfileResponse createStaff(CreateStaffRequest request) {
        if (userRepository.existsByEmail(request.getEmail()))
            throw new RuntimeException("Email already registered");

        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(User.Role.STAFF)
                .isActive(true)
                .build();
        userRepository.save(user);

        Staff staff = Staff.builder()
                .user(user)
                .fullName(request.getFullName())
                .department(request.getDepartment())
                .designation(request.getDesignation())
                .phone(request.getPhone())
                .build();
        staffRepository.save(staff);
        return buildProfile(user);
    }

    // ── Create student — called by staff or admin ─────────────────────────────
    @Transactional
    public UserProfileResponse createStudent(CreateStudentRequest request, String callerEmail) {
        if (userRepository.existsByEmail(request.getEmail()))
            throw new RuntimeException("Email already registered: " + request.getEmail());

        if (studentRepository.findByEnrollmentNo(request.getEnrollmentNo()).isPresent())
            throw new RuntimeException("Enrollment number already exists: " + request.getEnrollmentNo());

        // registeredBy is optional — admin may not have a staff profile
        Staff registeredBy = staffRepository.findByUser_Email(callerEmail).orElse(null);

        // Default password to enrollmentNo if not provided
        String password = (request.getPassword() != null && !request.getPassword().isBlank())
                ? request.getPassword()
                : request.getEnrollmentNo();

        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(password))
                .role(User.Role.STUDENT)
                .isActive(true)
                .build();
        userRepository.save(user);

        Student student = Student.builder()
                .user(user)
                .registeredBy(registeredBy)
                .fullName(request.getFullName())
                .enrollmentNo(request.getEnrollmentNo())
                .department(request.getDepartment())
                .yearOfStudy(request.getYearOfStudy())
                .phone(request.getPhone())
                .build();
        studentRepository.save(student);
        return buildProfile(user);
    }

    // ── Edit student personal data ────────────────────────────────────────────
    @Transactional
    public UserProfileResponse updateStudentData(Long studentId, UpdateStudentRequest request) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        if (request.getFullName()    != null) student.setFullName(request.getFullName());
        if (request.getDepartment()  != null) student.setDepartment(request.getDepartment());
        if (request.getPhone()       != null) student.setPhone(request.getPhone());
        if (request.getYearOfStudy() != null) student.setYearOfStudy(request.getYearOfStudy());
        studentRepository.save(student);
        return buildProfile(student.getUser());
    }

    // ── Update own profile ────────────────────────────────────────────────────
    @Transactional
    public UserProfileResponse updateProfile(String email, UpdateProfileRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        switch (user.getRole()) {
            case ADMIN -> {
                Admin admin = adminRepository.findByUser(user)
                        .orElse(Admin.builder().user(user).fullName("Admin").build());
                if (request.getFullName()    != null) admin.setFullName(request.getFullName());
                if (request.getPhone()       != null) admin.setPhone(request.getPhone());
                if (request.getProfileImage()!= null) admin.setProfileImage(request.getProfileImage());
                adminRepository.save(admin);
            }
            case STAFF -> {
                Staff staff = staffRepository.findByUser(user)
                        .orElseThrow(() -> new RuntimeException("Staff profile not found"));
                if (request.getFullName()    != null) staff.setFullName(request.getFullName());
                if (request.getPhone()       != null) staff.setPhone(request.getPhone());
                if (request.getProfileImage()!= null) staff.setProfileImage(request.getProfileImage());
                staffRepository.save(staff);
            }
            case STUDENT -> {
                Student student = studentRepository.findByUser(user)
                        .orElseThrow(() -> new RuntimeException("Student profile not found"));
                if (request.getFullName()    != null) student.setFullName(request.getFullName());
                if (request.getPhone()       != null) student.setPhone(request.getPhone());
                if (request.getProfileImage()!= null) student.setProfileImage(request.getProfileImage());
                studentRepository.save(student);
            }
        }
        return buildProfile(user);
    }

    @Transactional
    public void deactivateUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setIsActive(false);
        userRepository.save(user);
    }

    @Transactional
    public void reactivateUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setIsActive(true);
        userRepository.save(user);
    }

    public UserProfileResponse buildProfile(User user) {
        var builder = UserProfileResponse.builder()
                .userId(user.getUserId())
                .email(user.getEmail())
                .role(user.getRole().name())
                .isActive(user.getIsActive());

        switch (user.getRole()) {
            case ADMIN   -> adminRepository.findByUser(user).ifPresent(a -> {
                builder.fullName(a.getFullName());
                builder.phone(a.getPhone());
                builder.profileImage(a.getProfileImage());
            });
            case STAFF   -> staffRepository.findByUser(user).ifPresent(s -> {
                builder.fullName(s.getFullName());
                builder.phone(s.getPhone());
                builder.department(s.getDepartment());
                builder.designation(s.getDesignation());
                builder.profileImage(s.getProfileImage());
            });
            case STUDENT -> studentRepository.findByUser(user).ifPresent(s -> {
                builder.fullName(s.getFullName());
                builder.phone(s.getPhone());
                builder.department(s.getDepartment());
                builder.enrollmentNo(s.getEnrollmentNo());
                builder.yearOfStudy(s.getYearOfStudy());
                builder.studentId(s.getStudentId());
                builder.profileImage(s.getProfileImage());
            });
        }
        return builder.build();
    }
}
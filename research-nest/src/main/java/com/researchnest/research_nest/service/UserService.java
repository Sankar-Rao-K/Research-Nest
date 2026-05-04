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

    private final UserRepository userRepository;
    private final AdminRepository adminRepository;
    private final StaffRepository staffRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;

    public UserProfileResponse getMyProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
        return buildProfile(user);
    }

    public List<UserProfileResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::buildProfile)
                .collect(Collectors.toList());
    }

    public UserProfileResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
        return buildProfile(user);
    }

    @Transactional
    public UserProfileResponse createStaff(
            CreateStaffRequest request) {
        if (userRepository.existsByEmail(request.getEmail()))
            throw new RuntimeException("Email already registered");

        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(
                        request.getPassword()))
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

    @Transactional
    public UserProfileResponse createStudent(
            CreateStudentRequest request, String staffEmail) {
        if (userRepository.existsByEmail(request.getEmail()))
            throw new RuntimeException("Email already registered");

        if (studentRepository.findByEnrollmentNo(
                request.getEnrollmentNo()).isPresent())
            throw new RuntimeException(
                    "Enrollment number already exists");

        Staff staff = staffRepository.findByUser_Email(staffEmail)
                .orElseThrow(() ->
                        new RuntimeException("Staff profile not found"));

        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(
                        request.getPassword()))
                .role(User.Role.STUDENT)
                .isActive(true)
                .build();
        userRepository.save(user);

        Student student = Student.builder()
                .user(user)
                .registeredBy(staff)
                .fullName(request.getFullName())
                .enrollmentNo(request.getEnrollmentNo())
                .department(request.getDepartment())
                .yearOfStudy(request.getYearOfStudy())
                .phone(request.getPhone())
                .build();
        studentRepository.save(student);
        return buildProfile(user);
    }

    @Transactional
    public UserProfileResponse updateProfile(
            String email, UpdateProfileRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        switch (user.getRole()) {
            case ADMIN -> {
                Admin admin = adminRepository.findByUser(user)
                        .orElse(Admin.builder().user(user)
                                .fullName("Admin").build());
                if (request.getFullName() != null)
                    admin.setFullName(request.getFullName());
                if (request.getPhone() != null)
                    admin.setPhone(request.getPhone());
                if (request.getProfileImage() != null)
                    admin.setProfileImage(request.getProfileImage());
                adminRepository.save(admin);
            }
            case STAFF -> {
                Staff staff = staffRepository.findByUser(user)
                        .orElseThrow(() -> new RuntimeException(
                                "Staff profile not found"));
                if (request.getFullName() != null)
                    staff.setFullName(request.getFullName());
                if (request.getPhone() != null)
                    staff.setPhone(request.getPhone());
                if (request.getProfileImage() != null)
                    staff.setProfileImage(request.getProfileImage());
                staffRepository.save(staff);
            }
            case STUDENT -> {
                Student student = studentRepository.findByUser(user)
                        .orElseThrow(() -> new RuntimeException(
                                "Student profile not found"));
                if (request.getFullName() != null)
                    student.setFullName(request.getFullName());
                if (request.getPhone() != null)
                    student.setPhone(request.getPhone());
                if (request.getProfileImage() != null)
                    student.setProfileImage(
                            request.getProfileImage());
                studentRepository.save(student);
            }
        }
        return buildProfile(user);
    }

    @Transactional
    public void deactivateUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
        user.setIsActive(false);
        userRepository.save(user);
    }

    @Transactional
    public void reactivateUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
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
            case ADMIN -> adminRepository.findByUser(user)
                    .ifPresent(a -> {
                        builder.fullName(a.getFullName());
                        builder.phone(a.getPhone());
                        builder.profileImage(a.getProfileImage());
                    });
            case STAFF -> staffRepository.findByUser(user)
                    .ifPresent(s -> {
                        builder.fullName(s.getFullName());
                        builder.phone(s.getPhone());
                        builder.department(s.getDepartment());
                        builder.designation(s.getDesignation());
                        builder.profileImage(s.getProfileImage());
                    });
            case STUDENT -> studentRepository.findByUser(user)
                    .ifPresent(s -> {
                        builder.fullName(s.getFullName());
                        builder.phone(s.getPhone());
                        builder.department(s.getDepartment());
                        builder.enrollmentNo(s.getEnrollmentNo());
                        builder.yearOfStudy(s.getYearOfStudy());
                        builder.profileImage(s.getProfileImage());
                    });
        }
        return builder.build();
    }
}
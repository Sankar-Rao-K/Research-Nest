package com.researchnest.research_nest.repository;

import com.researchnest.research_nest.model.Staff;
import com.researchnest.research_nest.model.Student;
import com.researchnest.research_nest.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByUser(User user);
    Optional<Student> findByUser_Email(String email);
    Optional<Student> findByEnrollmentNo(String enrollmentNo);
    List<Student> findByRegisteredBy(Staff staff);
    List<Student> findByDepartment(String department);
}
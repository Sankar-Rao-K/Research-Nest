package com.researchnest.research_nest.repository;

import com.researchnest.research_nest.model.Staff;
import com.researchnest.research_nest.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface StaffRepository extends JpaRepository<Staff, Long> {
    Optional<Staff> findByUser(User user);
    Optional<Staff> findByUser_Email(String email);
    List<Staff> findByDepartment(String department);
}
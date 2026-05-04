package com.researchnest.research_nest.repository;

import com.researchnest.research_nest.model.Admin;
import com.researchnest.research_nest.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface AdminRepository extends JpaRepository<Admin, Long> {
    Optional<Admin> findByUser(User user);
    Optional<Admin> findByUser_Email(String email);
}
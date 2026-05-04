package com.researchnest.research_nest.repository;

import com.researchnest.research_nest.model.Project;
import com.researchnest.research_nest.model.Staff;
import com.researchnest.research_nest.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {
    List<Project> findByCreatedBy(Staff staff);
    List<Project> findByStatus(Project.Status status);
    List<Project> findByCreatedByAndStatus(Staff staff, Project.Status status);

    @Query("SELECT DISTINCT pm.project FROM ProjectMember pm " +
            "WHERE pm.student = :student")
    List<Project> findByMember(@Param("student") Student student);

    long countByStatus(Project.Status status);
}
package com.researchnest.research_nest.repository;

import com.researchnest.research_nest.model.Project;
import com.researchnest.research_nest.model.ProjectMember;
import com.researchnest.research_nest.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectMemberRepository
        extends JpaRepository<ProjectMember, Long> {
    List<ProjectMember> findByProject(Project project);
    Optional<ProjectMember> findByProjectAndStudent(
            Project project, Student student);
    boolean existsByProjectAndStudent(Project project, Student student);
    List<ProjectMember> findByStudent(Student student);
}
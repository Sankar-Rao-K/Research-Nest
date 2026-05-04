package com.researchnest.research_nest.repository;

import com.researchnest.research_nest.model.Certification;
import com.researchnest.research_nest.model.Project;
import com.researchnest.research_nest.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CertificationRepository
        extends JpaRepository<Certification, Long> {
    List<Certification> findByStudent(Student student);
    List<Certification> findByProject(Project project);
    List<Certification> findByStatus(Certification.Status status);
    Optional<Certification> findByStudentAndProject(
            Student student, Project project);
    Optional<Certification> findByCertUniqueId(String certUniqueId);
    long countByStatus(Certification.Status status);
}
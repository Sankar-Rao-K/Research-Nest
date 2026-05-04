package com.researchnest.research_nest.repository;

import com.researchnest.research_nest.model.Technology;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface TechnologyRepository
        extends JpaRepository<Technology, Long> {
    Optional<Technology> findByName(String name);
    boolean existsByName(String name);
}
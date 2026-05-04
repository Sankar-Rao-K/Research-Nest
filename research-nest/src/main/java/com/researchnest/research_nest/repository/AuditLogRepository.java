package com.researchnest.research_nest.repository;

import com.researchnest.research_nest.model.AuditLog;
import com.researchnest.research_nest.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AuditLogRepository
        extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findTop20ByOrderByTimestampDesc();
    List<AuditLog> findByUser(User user);
}
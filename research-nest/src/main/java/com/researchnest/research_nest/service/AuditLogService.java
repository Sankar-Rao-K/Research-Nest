package com.researchnest.research_nest.service;

import com.researchnest.research_nest.model.AuditLog;
import com.researchnest.research_nest.model.User;
import com.researchnest.research_nest.repository.AuditLogRepository;
import com.researchnest.research_nest.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    public void log(String email, String action,
                    String entityType, String entityId) {
        User user = userRepository.findByEmail(email).orElse(null);
        AuditLog log = AuditLog.builder()
                .user(user)
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .build();
        auditLogRepository.save(log);
    }
}
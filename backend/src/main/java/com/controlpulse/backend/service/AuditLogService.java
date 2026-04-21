package com.controlpulse.backend.service;

import com.controlpulse.backend.entity.AuditLog;
import com.controlpulse.backend.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public AuditLog createAuditLog(AuditLog auditLog) {
        return auditLogRepository.save(auditLog);
    }

    public List<AuditLog> getLogsByIssueId(Long issueId) {
        return auditLogRepository.findByIssueIdOrderByChangedAtDesc(issueId);
    }
}

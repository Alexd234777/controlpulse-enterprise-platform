package com.controlpulse.backend.repository;

import com.controlpulse.backend.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findByIssueIdOrderByChangedAtDesc(Long issueId);
}

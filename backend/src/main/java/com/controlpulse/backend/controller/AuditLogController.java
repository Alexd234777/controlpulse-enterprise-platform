package com.controlpulse.backend.controller;

import com.controlpulse.backend.entity.AuditLog;
import com.controlpulse.backend.service.AuditLogService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/audit-logs")
@CrossOrigin(origins = "*")
public class AuditLogController {

    private final AuditLogService auditLogService;

    public AuditLogController(AuditLogService auditLogService) {
        this.auditLogService = auditLogService;
    }

    @GetMapping("/issue/{issueId}")
    public List<AuditLog> getLogsByIssueId(@PathVariable Long issueId) {
        return auditLogService.getLogsByIssueId(issueId);
    }
}

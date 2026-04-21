package com.controlpulse.backend.service;

import com.controlpulse.backend.entity.AuditLog;
import com.controlpulse.backend.entity.Issue;
import com.controlpulse.backend.repository.IssueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
public class IssueService {

    private static final Set<String> ALLOWED_STATUSES = Set.of(
            "OPEN",
            "IN_PROGRESS",
            "RESOLVED"
    );

    private final IssueRepository issueRepository;
    private final AuditLogService auditLogService;

    public IssueService(IssueRepository issueRepository, AuditLogService auditLogService) {
        this.issueRepository = issueRepository;
        this.auditLogService = auditLogService;
    }

    public List<Issue> getAllIssues() {
        return issueRepository.findAll();
    }

    public Issue createIssue(Issue issue) {
        return issueRepository.save(issue);
    }

    @Transactional
    public Issue updateIssueStatus(Long issueId, String status) {
        String normalizedStatus = status == null ? "" : status.trim().toUpperCase();

        if (!ALLOWED_STATUSES.contains(normalizedStatus)) {
            throw new RuntimeException("Invalid status. Use OPEN, IN_PROGRESS, or RESOLVED.");
        }

        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new RuntimeException("Issue not found with id: " + issueId));

        String oldStatus = issue.getStatus();

        if (oldStatus.equals(normalizedStatus)) {
            return issue;
        }

        issue.setStatus(normalizedStatus);
        Issue updatedIssue = issueRepository.save(issue);

        AuditLog auditLog = AuditLog.builder()
                .issueId(updatedIssue.getId())
                .actionType("STATUS_CHANGED")
                .oldValue(oldStatus)
                .newValue(normalizedStatus)
                .build();

        auditLogService.createAuditLog(auditLog);

        return updatedIssue;
    }
}
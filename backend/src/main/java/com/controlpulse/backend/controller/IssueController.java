package com.controlpulse.backend.controller;

import com.controlpulse.backend.entity.Issue;
import com.controlpulse.backend.service.IssueService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/issues")
@CrossOrigin(origins = "*")
public class IssueController {

    private final IssueService issueService;

    public IssueController(IssueService issueService) {
        this.issueService = issueService;
    }

    @GetMapping
    public List<Issue> getAllIssues() {
        return issueService.getAllIssues();
    }

    @PostMapping
    public Issue createIssue(@Valid @RequestBody Issue issue) {
        return issueService.createIssue(issue);
    }

    @PatchMapping("/{issueId}/status")
    public Issue updateIssueStatus(
            @PathVariable Long issueId,
            @RequestParam String status
    ) {
        return issueService.updateIssueStatus(issueId, status);
    }
}
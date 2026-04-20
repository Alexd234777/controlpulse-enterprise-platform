package com.controlpulse.backend.repository;

import com.controlpulse.backend.entity.Issue;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IssueRepository extends JpaRepository<Issue, Long> {
    List<Issue> findBySourceDatasetId(Long sourceDatasetId);

    boolean existsBySourceDatasetIdAndSourceRecordId(Long sourceDatasetId, Long sourceRecordId);
}
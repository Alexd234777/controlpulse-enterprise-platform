package com.controlpulse.backend.repository;

import com.controlpulse.backend.entity.DataRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DataRecordRepository extends JpaRepository<DataRecord, Long> {
    List<DataRecord> findByDatasetId(Long datasetId);
}
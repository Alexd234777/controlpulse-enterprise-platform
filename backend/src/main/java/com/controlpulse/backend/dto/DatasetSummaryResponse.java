package com.controlpulse.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class DatasetSummaryResponse {
    private Long datasetId;
    private int totalRecords;
    private int flaggedRecords;
    private int cleanRecords;
    private int generatedIssues;
}
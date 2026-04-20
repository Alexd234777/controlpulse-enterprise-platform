package com.controlpulse.backend.service;

import com.controlpulse.backend.dto.DatasetSummaryResponse;
import com.controlpulse.backend.entity.DataRecord;
import com.controlpulse.backend.entity.Dataset;
import com.controlpulse.backend.entity.Issue;
import com.controlpulse.backend.repository.DataRecordRepository;
import com.controlpulse.backend.repository.DatasetRepository;
import com.controlpulse.backend.repository.IssueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

@Service
public class DatasetService {

    private final DatasetRepository datasetRepository;
    private final DataRecordRepository dataRecordRepository;
    private final IssueRepository issueRepository;

    public DatasetService(
            DatasetRepository datasetRepository,
            DataRecordRepository dataRecordRepository,
            IssueRepository issueRepository
    ) {
        this.datasetRepository = datasetRepository;
        this.dataRecordRepository = dataRecordRepository;
        this.issueRepository = issueRepository;
    }

    public List<Dataset> getAllDatasets() {
        return datasetRepository.findAll();
    }

    public Dataset createDataset(Dataset dataset) {
        return datasetRepository.save(dataset);
    }

    public List<DataRecord> getRecordsByDatasetId(Long datasetId) {
        return dataRecordRepository.findByDatasetId(datasetId);
    }

    @Transactional
    public Dataset uploadCsvDataset(String name, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new RuntimeException("CSV file is empty.");
        }

        Dataset dataset = Dataset.builder()
                .name(name)
                .sourceType("CSV")
                .build();

        Dataset savedDataset = datasetRepository.save(dataset);

        List<DataRecord> records = new ArrayList<>();

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {

            String line;
            boolean firstLine = true;

            while ((line = reader.readLine()) != null) {
                if (line.trim().isEmpty()) {
                    continue;
                }

                if (firstLine) {
                    firstLine = false;
                    continue;
                }

                String[] parts = line.split(",");

                String referenceId = parts.length > 0 ? parts[0].trim() : "";
                String amountText = parts.length > 1 ? parts[1].trim() : "0";
                String status = parts.length > 2 ? parts[2].trim() : "";

                Double amount = parseAmount(amountText);

                boolean flagged = false;
                List<String> messages = new ArrayList<>();

                if (referenceId.isBlank()) {
                    flagged = true;
                    messages.add("Missing reference ID");
                    referenceId = "MISSING_REFERENCE";
                }

                if (status.isBlank()) {
                    flagged = true;
                    messages.add("Missing status");
                    status = "MISSING_STATUS";
                }

                if (amount < 0) {
                    flagged = true;
                    messages.add("Negative amount");
                }

                DataRecord record = DataRecord.builder()
                        .dataset(savedDataset)
                        .referenceId(referenceId)
                        .amount(amount)
                        .status(status)
                        .flagged(flagged)
                        .validationMessage(String.join("; ", messages))
                        .build();

                records.add(record);
            }

            dataRecordRepository.saveAll(records);
            return savedDataset;

        } catch (IOException e) {
            throw new RuntimeException("Failed to process CSV file.", e);
        }
    }

    @Transactional
public List<Issue> generateIssuesFromDataset(Long datasetId) {
    List<DataRecord> records = dataRecordRepository.findByDatasetId(datasetId);
    List<Issue> createdIssues = new ArrayList<>();

    for (DataRecord record : records) {
        if (!record.isFlagged()) {
            continue;
        }

        boolean alreadyExists = issueRepository.existsBySourceDatasetIdAndSourceRecordId(
                datasetId,
                record.getId()
        );

        if (alreadyExists) {
            continue;
        }

        Issue issue = Issue.builder()
                .title("Control failure for record " + record.getReferenceId())
                .description(buildIssueDescription(record))
                .severity("HIGH")
                .status("OPEN")
                .sourceDatasetId(datasetId)
                .sourceRecordId(record.getId())
                .sourceReferenceId(record.getReferenceId())
                .build();

        createdIssues.add(issueRepository.save(issue));
    }

    return createdIssues;
}

    public DatasetSummaryResponse getDatasetSummary(Long datasetId) {
        List<DataRecord> records = dataRecordRepository.findByDatasetId(datasetId);
        List<Issue> issues = issueRepository.findBySourceDatasetId(datasetId);

        int totalRecords = records.size();
        int flaggedRecords = (int) records.stream().filter(DataRecord::isFlagged).count();
        int cleanRecords = totalRecords - flaggedRecords;
        int generatedIssues = issues.size();

        return new DatasetSummaryResponse(
                datasetId,
                totalRecords,
                flaggedRecords,
                cleanRecords,
                generatedIssues
        );
    }

    private String buildIssueDescription(DataRecord record) {
        return "Reference ID: " + record.getReferenceId()
                + " | Amount: " + record.getAmount()
                + " | Status: " + record.getStatus()
                + " | Validation: " + record.getValidationMessage();
    }

    private Double parseAmount(String amountText) {
        try {
            return Double.parseDouble(amountText);
        } catch (NumberFormatException e) {
            return 0.0;
        }
    }
}
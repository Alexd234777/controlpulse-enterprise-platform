package com.controlpulse.backend.controller;

import com.controlpulse.backend.dto.DatasetSummaryResponse;
import com.controlpulse.backend.entity.DataRecord;
import com.controlpulse.backend.entity.Dataset;
import com.controlpulse.backend.entity.Issue;
import com.controlpulse.backend.service.DatasetService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/datasets")
@CrossOrigin(origins = "*")
public class DatasetController {

    private final DatasetService datasetService;

    public DatasetController(DatasetService datasetService) {
        this.datasetService = datasetService;
    }

    @GetMapping
    public List<Dataset> getAllDatasets() {
        return datasetService.getAllDatasets();
    }

    @PostMapping
    public Dataset createDataset(@Valid @RequestBody Dataset dataset) {
        return datasetService.createDataset(dataset);
    }

    @PostMapping("/upload")
    public Dataset uploadDataset(
            @RequestParam("name") String name,
            @RequestParam("file") MultipartFile file
    ) {
        return datasetService.uploadCsvDataset(name, file);
    }

    @GetMapping("/{datasetId}/records")
    public List<DataRecord> getRecordsByDatasetId(@PathVariable Long datasetId) {
        return datasetService.getRecordsByDatasetId(datasetId);
    }

    @PostMapping("/{datasetId}/generate-issues")
    public List<Issue> generateIssues(@PathVariable Long datasetId) {
        return datasetService.generateIssuesFromDataset(datasetId);
    }

    @GetMapping("/{datasetId}/summary")
    public DatasetSummaryResponse getDatasetSummary(@PathVariable Long datasetId) {
        return datasetService.getDatasetSummary(datasetId);
    }
}
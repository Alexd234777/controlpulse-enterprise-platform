package com.controlpulse.backend.repository;

import com.controlpulse.backend.entity.Dataset;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DatasetRepository extends JpaRepository<Dataset, Long> {
}
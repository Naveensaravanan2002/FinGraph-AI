package com.fingraph.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class MetricsResponse {
    private Long totalTransactions;
    private Long totalAccounts;
    private Long totalAlerts;
    private Long confirmedFraud;
    private Long falsePositives;
    private Long escalated;
    private Double accuracyPercentage;
    private Double avgDetectionTimeMs;
    private Long cycleDetections;
    private Long structuringDetections;
    private Long rapidMovementDetections;
    private Long muleDetections;
}
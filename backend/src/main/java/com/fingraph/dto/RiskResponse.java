package com.fingraph.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class RiskResponse {
    private String accountId;
    private int riskScore;
    private String riskLevel;
    private List<String> detectedPatterns;
    private List<String> reasons;
    private long timeToDetectMs;
}
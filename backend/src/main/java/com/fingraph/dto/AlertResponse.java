package com.fingraph.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AlertResponse {
    private String alertId;
    private String accountId;
    private String alertType;
    private String message;
    private Integer riskScore;
    private String riskLevel;
    private String detectedPatterns;
    private String status;
    private LocalDateTime createdAt;
    private Long timeToDetectMs;
}
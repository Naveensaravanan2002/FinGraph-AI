package com.fingraph.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.core.schema.Property;
import org.springframework.data.neo4j.core.schema.GeneratedValue;

import java.time.LocalDateTime;

@Node
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Alert {

    @Id
    @GeneratedValue
    private Long id;

    @Property
    private String alertId;

    @Property
    private String accountId;

    @Property
    private String alertType; // HIGH_RISK, MEDIUM_RISK, PATTERN_DETECTED

    @Property
    private String message;

    @Property
    private Integer riskScore;

    @Property
    private String riskLevel;

    @Property
    private String detectedPatterns;

    @Property
    private String status; // OPEN, UNDER_REVIEW, RESOLVED, ESCALATED

    @Property
    private LocalDateTime createdAt;

    @Property
    private LocalDateTime resolvedAt;

    @Property
    private String resolvedBy;

    @Property
    private String resolution; // BLOCKED, CLEARED, ESCALATED_TO_ADMIN

    @Property
    private Long timeToDetectMs; // milliseconds from transaction to flag
}
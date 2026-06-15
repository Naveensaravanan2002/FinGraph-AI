package com.fingraph.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.core.schema.Property;

import java.time.LocalDateTime;

@Node
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Account {

    @Id
    private String accountId;

    @Property
    private String ownerName;

    @Property
    private String email;

    @Property
    private String accountType; // PERSONAL, BUSINESS, OFFSHORE

    @Property
    private Double balance;

    @Property
    private String status; // ACTIVE, FLAGGED, BLOCKED, UNDER_REVIEW

    @Property
    private Integer riskScore;

    @Property
    private String riskLevel; // LOW, MEDIUM, HIGH

    @Property
    private LocalDateTime createdAt;

    @Property
    private LocalDateTime lastActivityAt;

    @Property
    private Boolean isMule;

    @Property
    private String flagReason;

    @Property
    private String blockedBy; // analyst username who recommended

    @Property
    private String approvedBy; // admin username who approved block

    @Property
    private LocalDateTime lastClearedAt;

    @Property
    private String detectedPatterns;
}
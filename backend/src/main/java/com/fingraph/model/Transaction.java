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
public class Transaction {

    @Id
    @GeneratedValue
    private Long id;

    @Property
    private String transactionId;

    @Property
    private String fromAccountId;

    @Property
    private String toAccountId;

    @Property
    private Double amount;

    @Property
    private String currency;

    @Property
    private LocalDateTime timestamp;

    @Property
    private String transactionType; // TRANSFER, DEPOSIT, WITHDRAWAL

    @Property
    private String status; // COMPLETED, PENDING, BLOCKED

    @Property
    private Boolean flagged;

    @Property
    private String flagReason;

    @Property
    private Integer riskScore;

    @Property
    private String detectedPatterns; // comma separated: CYCLE, STRUCTURING, RAPID_MOVEMENT, MULE
}
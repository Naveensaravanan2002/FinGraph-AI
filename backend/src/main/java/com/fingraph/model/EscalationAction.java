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
public class EscalationAction {

    @Id
    @GeneratedValue
    private Long id;

    @Property
    private String actionId;

    @Property
    private String accountId;

    @Property
    private String alertId;

    @Property
    private String recommendedBy; // analyst username

    @Property
    private String recommendation; // BLOCK, CLEAR

    @Property
    private String analystNote;

    @Property
    private String status; // PENDING_ADMIN, APPROVED, REJECTED

    @Property
    private String reviewedBy; // admin username

    @Property
    private String adminNote;

    @Property
    private LocalDateTime createdAt;

    @Property
    private LocalDateTime reviewedAt;
}
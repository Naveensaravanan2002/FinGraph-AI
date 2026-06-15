package com.fingraph.fraud;

import org.springframework.data.neo4j.core.Neo4jClient;
import org.springframework.stereotype.Component;

@Component
public class CycleDetector {

    private final Neo4jClient neo4jClient;

    public CycleDetector(Neo4jClient neo4jClient) {
        this.neo4jClient = neo4jClient;
    }

    public boolean detect(String accountId, String lastCleared) {
        try {
            Long cycleCount = neo4jClient.query(
                "MATCH path = (a:Account {accountId: $accountId})" +
                "-[:TRANSFER*2..5]->(a) " +
                "WHERE ALL(r IN relationships(path) WHERE r.timestamp > $lastCleared) " +
                "RETURN count(path) as cycleCount"
            )
            .bind(accountId).to("accountId")
            .bind(lastCleared).to("lastCleared")
            .fetchAs(Long.class)
            .one()
            .orElse(0L);
            return cycleCount > 0;
        } catch (Exception e) {
            return false;
        }
    }

    public int getScore() { return 35; }
    public String getPatternName() { return "CYCLE"; }
    public String getReason() {
        return "Account participates in circular transaction loops — classic layering behavior in money laundering";
    }
}
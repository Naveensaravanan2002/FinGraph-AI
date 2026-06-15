package com.fingraph.fraud;

import org.springframework.data.neo4j.core.Neo4jClient;
import org.springframework.stereotype.Component;

@Component
public class RapidMovementDetector {

    private final Neo4jClient neo4jClient;

    public RapidMovementDetector(Neo4jClient neo4jClient) {
        this.neo4jClient = neo4jClient;
    }

    public boolean detect(String accountId, String lastCleared) {
        try {
            Long chainCount = neo4jClient.query(
                "MATCH (a:Account {accountId: $accountId})-[t1:TRANSFER]->(b:Account)" +
                "-[t2:TRANSFER]->(c:Account) " +
                "WHERE t1.timestamp > $lastCleared AND t2.timestamp > $lastCleared " +
                "RETURN count(*) as chainCount"
            )
            .bind(accountId).to("accountId")
            .bind(lastCleared).to("lastCleared")
            .fetchAs(Long.class)
            .one()
            .orElse(0L);
            return chainCount >= 3;
        } catch (Exception e) {
            return false;
        }
    }

    public int getScore() { return 25; }
    public String getPatternName() { return "RAPID_MOVEMENT"; }
    public String getReason() {
        return "Funds moving rapidly through multiple accounts in chain — consistent with layering activity";
    }
}
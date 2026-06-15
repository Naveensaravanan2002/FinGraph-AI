package com.fingraph.fraud;

import org.springframework.data.neo4j.core.Neo4jClient;
import org.springframework.stereotype.Component;

@Component
public class StructuringDetector {

    private final Neo4jClient neo4jClient;

    public StructuringDetector(Neo4jClient neo4jClient) {
        this.neo4jClient = neo4jClient;
    }

    public boolean detect(String accountId, String lastCleared) {
        try {
            Long structureCount = neo4jClient.query(
                "MATCH (a:Account {accountId: $accountId})-[t:TRANSFER]->() " +
                "WHERE toFloat(t.amount) >= 40000 AND toFloat(t.amount) < 50000 " +
                "AND t.timestamp > $lastCleared " +
                "RETURN count(t) as structureCount"
            )
            .bind(accountId).to("accountId")
            .bind(lastCleared).to("lastCleared")
            .fetchAs(Long.class)
            .one()
            .orElse(0L);
            return structureCount >= 3;
        } catch (Exception e) {
            return false;
        }
    }

    public int getScore() { return 25; }
    public String getPatternName() { return "STRUCTURING"; }
    public String getReason() {
        return "Multiple transactions just below ₹50,000 reporting threshold — structuring (smurfing) detected";
    }
}
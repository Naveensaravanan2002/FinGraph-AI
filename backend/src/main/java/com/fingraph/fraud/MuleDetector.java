package com.fingraph.fraud;

import org.springframework.data.neo4j.core.Neo4jClient;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class MuleDetector {

    private final Neo4jClient neo4jClient;

    public MuleDetector(Neo4jClient neo4jClient) {
        this.neo4jClient = neo4jClient;
    }

    public boolean detect(String accountId, String lastCleared) {
        try {
            Map<String, Object> inResult = neo4jClient.query(
                "MATCH ()-[t:TRANSFER]->(a:Account {accountId: $accountId}) " +
                "WHERE t.timestamp > $lastCleared " +
                "RETURN count(t) as inCount, sum(toFloat(t.amount)) as inAmount"
            )
            .bind(accountId).to("accountId")
            .bind(lastCleared).to("lastCleared")
            .fetch()
            .one()
            .orElse(Map.of());

            Map<String, Object> outResult = neo4jClient.query(
                "MATCH (a:Account {accountId: $accountId})-[t:TRANSFER]->() " +
                "WHERE t.timestamp > $lastCleared " +
                "RETURN count(t) as outCount, sum(toFloat(t.amount)) as outAmount"
            )
            .bind(accountId).to("accountId")
            .bind(lastCleared).to("lastCleared")
            .fetch()
            .one()
            .orElse(Map.of());

            long inCount = 0;
            double inAmount = 0.0;
            long outCount = 0;
            double outAmount = 0.0;

            if (inResult.containsKey("inCount") && inResult.get("inCount") != null) {
                inCount = ((Number) inResult.get("inCount")).longValue();
            }
            if (inResult.containsKey("inAmount") && inResult.get("inAmount") != null) {
                inAmount = ((Number) inResult.get("inAmount")).doubleValue();
            }
            if (outResult.containsKey("outCount") && outResult.get("outCount") != null) {
                outCount = ((Number) outResult.get("outCount")).longValue();
            }
            if (outResult.containsKey("outAmount") && outResult.get("outAmount") != null) {
                outAmount = ((Number) outResult.get("outAmount")).doubleValue();
            }

            if (inCount == 0 || outCount == 0) return false;

            double txRatio = (double) outCount / inCount;
            double amountRatio = inAmount > 0 ? outAmount / inAmount : 0;

            // Mule: receives and forwards most funds with high frequency
            return txRatio >= 0.7 && amountRatio >= 0.6 && inCount >= 5;
        } catch (Exception e) {
            return false;
        }
    }

    public int getScore() { return 20; }
    public String getPatternName() { return "MULE"; }
    public String getReason() {
        return "Account receives and immediately forwards funds with no legitimate economic purpose — mule account behavior";
    }
}
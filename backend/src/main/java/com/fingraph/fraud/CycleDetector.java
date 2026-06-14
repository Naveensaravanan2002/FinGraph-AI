package com.fingraph.fraud;

import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class CycleDetector {

    private final Driver neo4jDriver;

    public CycleDetector(Driver neo4jDriver) {
        this.neo4jDriver = neo4jDriver;
    }

    public boolean detect(String accountId) {
        try (Session session = neo4jDriver.session()) {
            // Check for actual graph cycles using TRANSFER relationships
            var result = session.run(
                "MATCH path = (a:Account {accountId: $accountId})" +
                "-[:TRANSFER*2..5]->(a) " +
                "RETURN count(path) as cycleCount",
                Map.of("accountId", accountId)
            );
            if (result.hasNext()) {
                long count = result.next().get("cycleCount").asLong(0);
                return count > 0;
            }
        } catch (Exception e) {
            return false;
        }
        return false;
    }

    public int getScore() { return 35; }
    public String getPatternName() { return "CYCLE"; }
    public String getReason() {
        return "Account participates in circular transaction loops — classic layering behavior in money laundering";
    }
}
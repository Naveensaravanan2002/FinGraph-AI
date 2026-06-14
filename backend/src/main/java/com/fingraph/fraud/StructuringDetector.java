package com.fingraph.fraud;

import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class StructuringDetector {

    private final Driver neo4jDriver;

    public StructuringDetector(Driver neo4jDriver) {
        this.neo4jDriver = neo4jDriver;
    }

    public boolean detect(String accountId) {
        try (Session session = neo4jDriver.session()) {
            var result = session.run(
                "MATCH (a:Account {accountId: $accountId})-[t:TRANSFER]->() " +
                "WHERE toFloat(t.amount) >= 40000 AND toFloat(t.amount) < 50000 " +
                "RETURN count(t) as structureCount",
                Map.of("accountId", accountId)
            );
            if (result.hasNext()) {
                long count = result.next().get("structureCount").asLong(0);
                return count >= 3;
            }
        } catch (Exception e) {
            return false;
        }
        return false;
    }

    public int getScore() { return 25; }
    public String getPatternName() { return "STRUCTURING"; }
    public String getReason() {
        return "Multiple transactions just below ₹50,000 reporting threshold — structuring (smurfing) detected";
    }
}
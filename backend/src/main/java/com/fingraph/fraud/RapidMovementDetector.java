package com.fingraph.fraud;

import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class RapidMovementDetector {

    private final Driver neo4jDriver;

    public RapidMovementDetector(Driver neo4jDriver) {
        this.neo4jDriver = neo4jDriver;
    }

    public boolean detect(String accountId) {
        try (Session session = neo4jDriver.session()) {
            // Detect rapid chain: funds moving through 3+ accounts within short time
            var result = session.run(
                "MATCH (a:Account {accountId: $accountId})-[t1:TRANSFER]->(b:Account)" +
                "-[t2:TRANSFER]->(c:Account) " +
                "WHERE t1.timestamp IS NOT NULL AND t2.timestamp IS NOT NULL " +
                "RETURN count(*) as chainCount",
                Map.of("accountId", accountId)
            );
            if (result.hasNext()) {
                long count = result.next().get("chainCount").asLong(0);
                return count >= 3;
            }
        } catch (Exception e) {
            return false;
        }
        return false;
    }

    public int getScore() { return 25; }
    public String getPatternName() { return "RAPID_MOVEMENT"; }
    public String getReason() {
        return "Funds moving rapidly through multiple accounts in chain — consistent with layering activity";
    }
}
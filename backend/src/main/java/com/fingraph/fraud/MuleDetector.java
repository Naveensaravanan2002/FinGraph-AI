package com.fingraph.fraud;

import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class MuleDetector {

    private final Driver neo4jDriver;

    public MuleDetector(Driver neo4jDriver) {
        this.neo4jDriver = neo4jDriver;
    }

    public boolean detect(String accountId) {
        try (Session session = neo4jDriver.session()) {
            var inResult = session.run(
                "MATCH ()-[t:TRANSFER]->(a:Account {accountId: $accountId}) " +
                "RETURN count(t) as inCount, sum(toFloat(t.amount)) as inAmount",
                Map.of("accountId", accountId)
            );
            var outResult = session.run(
                "MATCH (a:Account {accountId: $accountId})-[t:TRANSFER]->() " +
                "RETURN count(t) as outCount, sum(toFloat(t.amount)) as outAmount",
                Map.of("accountId", accountId)
            );

            long inCount = 0, outCount = 0;
            double inAmount = 0, outAmount = 0;

            if (inResult.hasNext()) {
                var r = inResult.next();
                inCount = r.get("inCount").asLong(0);
                inAmount = r.get("inAmount").asDouble(0);
            }
            if (outResult.hasNext()) {
                var r = outResult.next();
                outCount = r.get("outCount").asLong(0);
                outAmount = r.get("outAmount").asDouble(0);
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
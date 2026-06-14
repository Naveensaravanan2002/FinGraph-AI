package com.fingraph.fraud;

import com.fingraph.dto.RiskResponse;
import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class RiskScoringService {

    private final CycleDetector cycleDetector;
    private final StructuringDetector structuringDetector;
    private final RapidMovementDetector rapidMovementDetector;
    private final MuleDetector muleDetector;
    private final Driver neo4jDriver;

    public RiskScoringService(CycleDetector cycleDetector,
                               StructuringDetector structuringDetector,
                               RapidMovementDetector rapidMovementDetector,
                               MuleDetector muleDetector,
                               Driver neo4jDriver) {
        this.cycleDetector = cycleDetector;
        this.structuringDetector = structuringDetector;
        this.rapidMovementDetector = rapidMovementDetector;
        this.muleDetector = muleDetector;
        this.neo4jDriver = neo4jDriver;
    }

    public RiskResponse calculateRisk(String accountId) {
        long startTime = System.currentTimeMillis();

        int score = 0;
        List<String> patterns = new ArrayList<>();
        List<String> reasons = new ArrayList<>();

        // Run all detectors
        boolean hasCycle = cycleDetector.detect(accountId);
        boolean hasStructuring = structuringDetector.detect(accountId);
        boolean hasRapidMovement = rapidMovementDetector.detect(accountId);
        boolean isMule = muleDetector.detect(accountId);

        // Base scores
        if (hasCycle) {
            score += cycleDetector.getScore();
            patterns.add(cycleDetector.getPatternName());
            reasons.add(cycleDetector.getReason());
        }
        if (hasStructuring) {
            score += structuringDetector.getScore();
            patterns.add(structuringDetector.getPatternName());
            reasons.add(structuringDetector.getReason());
        }
        if (hasRapidMovement) {
            score += rapidMovementDetector.getScore();
            patterns.add(rapidMovementDetector.getPatternName());
            reasons.add(rapidMovementDetector.getReason());
        }
        if (isMule) {
            score += muleDetector.getScore();
            patterns.add(muleDetector.getPatternName());
            reasons.add(muleDetector.getReason());
        }

        // Combined pattern multiplier — multiple patterns = higher confidence
        int patternCount = patterns.size();
        if (patternCount >= 3) {
            score = (int)(score * 1.5);
            reasons.add("Multiple fraud patterns detected simultaneously — high confidence alert");
        } else if (patternCount == 2) {
            score = (int)(score * 1.25);
            reasons.add("Combined fraud patterns increase risk confidence");
        }

        // Transaction volume risk — high volume suspicious accounts
        int volumeScore = calculateVolumeRisk(accountId);
        score += volumeScore;
        if (volumeScore > 0) {
            reasons.add("Abnormally high transaction volume detected");
        }

        // Cap at 100
        score = Math.min(score, 100);

        String riskLevel;
        if (score >= 70) riskLevel = "HIGH";
        else if (score >= 41) riskLevel = "MEDIUM";
        else riskLevel = "LOW";

        long timeToDetect = System.currentTimeMillis() - startTime;

        return new RiskResponse(accountId, score, riskLevel, patterns, reasons, timeToDetect);
    }

    private int calculateVolumeRisk(String accountId) {
        try (Session session = neo4jDriver.session()) {
            var result = session.run(
                "MATCH (a:Account {accountId: $accountId})-[t:TRANSFER]-() " +
                "WHERE t.timestamp > toString(datetime() - duration('P7D')) " +
                "RETURN count(t) as txCount",
                Map.of("accountId", accountId)
            );
            if (result.hasNext()) {
                long count = result.next().get("txCount").asLong(0);
                if (count > 100) return 15;
                if (count > 50) return 8;
                if (count > 20) return 3;
            }
        } catch (Exception e) {
            // ignore
        }
        return 0;
    }
}
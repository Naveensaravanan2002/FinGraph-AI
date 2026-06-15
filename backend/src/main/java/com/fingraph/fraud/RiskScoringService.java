package com.fingraph.fraud;

import com.fingraph.dto.RiskResponse;
import com.fingraph.model.Account;
import com.fingraph.repository.AccountRepository;
import org.springframework.data.neo4j.core.Neo4jClient;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class RiskScoringService {

    private final CycleDetector cycleDetector;
    private final StructuringDetector structuringDetector;
    private final RapidMovementDetector rapidMovementDetector;
    private final MuleDetector muleDetector;
    private final Neo4jClient neo4jClient;
    private final AccountRepository accountRepository;

    public RiskScoringService(CycleDetector cycleDetector,
                               StructuringDetector structuringDetector,
                               RapidMovementDetector rapidMovementDetector,
                               MuleDetector muleDetector,
                               Neo4jClient neo4jClient,
                               AccountRepository accountRepository) {
        this.cycleDetector = cycleDetector;
        this.structuringDetector = structuringDetector;
        this.rapidMovementDetector = rapidMovementDetector;
        this.muleDetector = muleDetector;
        this.neo4jClient = neo4jClient;
        this.accountRepository = accountRepository;
    }

    public RiskResponse calculateRisk(String accountId) {
        long startTime = System.currentTimeMillis();

        int score = 0;
        List<String> patterns = new ArrayList<>();
        List<String> reasons = new ArrayList<>();

        // Fetch account to check last clearance timestamp
        Optional<Account> accountOpt = accountRepository.findByAccountId(accountId);
        LocalDateTime lastCleared = null;
        if (accountOpt.isPresent()) {
            lastCleared = accountOpt.get().getLastClearedAt();
        }
        String lastClearedStr = lastCleared != null ? lastCleared.toString() : "1970-01-01T00:00:00";

        // Run all detectors with clearance filtering
        boolean hasCycle = cycleDetector.detect(accountId, lastClearedStr);
        boolean hasStructuring = structuringDetector.detect(accountId, lastClearedStr);
        boolean hasRapidMovement = rapidMovementDetector.detect(accountId, lastClearedStr);
        boolean isMule = muleDetector.detect(accountId, lastClearedStr);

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

        // Transaction volume risk — high volume suspicious accounts (excluding resolved history)
        int volumeScore = calculateVolumeRisk(accountId, lastClearedStr);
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

    private int calculateVolumeRisk(String accountId, String lastCleared) {
        try {
            Long count = neo4jClient.query(
                "MATCH (a:Account {accountId: $accountId})-[t:TRANSFER]-() " +
                "WHERE t.timestamp > toString(datetime() - duration('P7D')) " +
                "AND t.timestamp > $lastCleared " +
                "RETURN count(t) as txCount"
            )
            .bind(accountId).to("accountId")
            .bind(lastCleared).to("lastCleared")
            .fetchAs(Long.class)
            .one()
            .orElse(0L);
            if (count > 100) return 15;
            if (count > 50) return 8;
            if (count > 20) return 3;
        } catch (Exception e) {
            // ignore
        }
        return 0;
    }
}
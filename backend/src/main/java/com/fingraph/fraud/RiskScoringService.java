package com.fingraph.fraud;

import com.fingraph.dto.RiskResponse;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class RiskScoringService {

    private final CycleDetector cycleDetector;
    private final StructuringDetector structuringDetector;
    private final RapidMovementDetector rapidMovementDetector;
    private final MuleDetector muleDetector;

    public RiskScoringService(CycleDetector cycleDetector,
                               StructuringDetector structuringDetector,
                               RapidMovementDetector rapidMovementDetector,
                               MuleDetector muleDetector) {
        this.cycleDetector = cycleDetector;
        this.structuringDetector = structuringDetector;
        this.rapidMovementDetector = rapidMovementDetector;
        this.muleDetector = muleDetector;
    }

    public RiskResponse calculateRisk(String accountId) {
        long startTime = System.currentTimeMillis();

        int score = 0;
        List<String> patterns = new ArrayList<>();
        List<String> reasons = new ArrayList<>();

        if (cycleDetector.detect(accountId)) {
            score += cycleDetector.getScore();
            patterns.add(cycleDetector.getPatternName());
            reasons.add(cycleDetector.getReason());
        }

        if (structuringDetector.detect(accountId)) {
            score += structuringDetector.getScore();
            patterns.add(structuringDetector.getPatternName());
            reasons.add(structuringDetector.getReason());
        }

        if (rapidMovementDetector.detect(accountId)) {
            score += rapidMovementDetector.getScore();
            patterns.add(rapidMovementDetector.getPatternName());
            reasons.add(rapidMovementDetector.getReason());
        }

        if (muleDetector.detect(accountId)) {
            score += muleDetector.getScore();
            patterns.add(muleDetector.getPatternName());
            reasons.add(muleDetector.getReason());
        }

        // Cap at 100
        score = Math.min(score, 100);

        String riskLevel;
        if (score >= 70) {
            riskLevel = "HIGH";
        } else if (score >= 41) {
            riskLevel = "MEDIUM";
        } else {
            riskLevel = "LOW";
        }

        long timeToDetect = System.currentTimeMillis() - startTime;

        return new RiskResponse(
            accountId,
            score,
            riskLevel,
            patterns,
            reasons,
            timeToDetect
        );
    }
}
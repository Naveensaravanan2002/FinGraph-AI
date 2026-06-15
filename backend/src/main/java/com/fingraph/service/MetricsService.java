package com.fingraph.service;

import com.fingraph.dto.MetricsResponse;
import com.fingraph.repository.AccountRepository;
import com.fingraph.repository.AlertRepository;
import com.fingraph.repository.TransactionRepository;
import org.springframework.data.neo4j.core.Neo4jClient;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class MetricsService {

    private final AccountRepository accountRepository;
    private final AlertRepository alertRepository;
    private final TransactionRepository transactionRepository;
    private final Neo4jClient neo4jClient;

    public MetricsService(AccountRepository accountRepository,
                          AlertRepository alertRepository,
                          TransactionRepository transactionRepository,
                          Neo4jClient neo4jClient) {
        this.accountRepository = accountRepository;
        this.alertRepository = alertRepository;
        this.transactionRepository = transactionRepository;
        this.neo4jClient = neo4jClient;
    }

    public MetricsResponse getMetrics() {
        long start = System.currentTimeMillis();

        Map<String, Object> results = neo4jClient.query(
            "CALL { MATCH (t:Transaction) RETURN count(t) AS totalTransactions } " +
            "CALL { MATCH (a:Account) RETURN count(a) AS totalAccounts } " +
            "CALL { MATCH (al:Alert) RETURN count(al) AS totalAlerts } " +
            "CALL { MATCH (cf:Alert) WHERE cf.status = 'RESOLVED' AND cf.resolution = 'BLOCKED' RETURN count(cf) AS confirmedFraud } " +
            "CALL { MATCH (fp:Alert) WHERE fp.status = 'RESOLVED' AND fp.resolution = 'CLEARED' RETURN count(fp) AS falsePositives } " +
            "CALL { MATCH (esc:Alert) WHERE esc.status = 'RESOLVED' AND esc.resolution = 'ESCALATED_TO_ADMIN' RETURN count(esc) AS escalated } " +
            "CALL { MATCH (avgAl:Alert) WHERE avgAl.timeToDetectMs IS NOT NULL RETURN avg(avgAl.timeToDetectMs) AS avgDetectionTime } " +
            "CALL { MATCH (cAl:Alert) WHERE cAl.detectedPatterns CONTAINS 'CYCLE' RETURN count(cAl) AS cycleDetections } " +
            "CALL { MATCH (sAl:Alert) WHERE sAl.detectedPatterns CONTAINS 'STRUCTURING' RETURN count(sAl) AS structuringDetections } " +
            "CALL { MATCH (rAl:Alert) WHERE rAl.detectedPatterns CONTAINS 'RAPID_MOVEMENT' RETURN count(rAl) AS rapidMovementDetections } " +
            "CALL { MATCH (mAl:Alert) WHERE mAl.detectedPatterns CONTAINS 'MULE' RETURN count(mAl) AS muleDetections } " +
            "RETURN totalTransactions, totalAccounts, totalAlerts, confirmedFraud, falsePositives, escalated, avgDetectionTime, cycleDetections, structuringDetections, rapidMovementDetections, muleDetections"
        )
        .fetch()
        .one()
        .orElse(Map.of());

        System.out.println("[METRICS LOG] Single batch metrics query took " + (System.currentTimeMillis() - start) + " ms");

        Long totalTransactions = ((Number) results.getOrDefault("totalTransactions", 0L)).longValue();
        Long totalAccounts = ((Number) results.getOrDefault("totalAccounts", 0L)).longValue();
        Long totalAlerts = ((Number) results.getOrDefault("totalAlerts", 0L)).longValue();
        Long confirmedFraud = ((Number) results.getOrDefault("confirmedFraud", 0L)).longValue();
        Long falsePositives = ((Number) results.getOrDefault("falsePositives", 0L)).longValue();
        Long escalated = ((Number) results.getOrDefault("escalated", 0L)).longValue();
        Double avgDetectionTime = results.get("avgDetectionTime") != null ? ((Number) results.get("avgDetectionTime")).doubleValue() : 0.0;
        Long cycleDetections = ((Number) results.getOrDefault("cycleDetections", 0L)).longValue();
        Long structuringDetections = ((Number) results.getOrDefault("structuringDetections", 0L)).longValue();
        Long rapidMovementDetections = ((Number) results.getOrDefault("rapidMovementDetections", 0L)).longValue();
        Long muleDetections = ((Number) results.getOrDefault("muleDetections", 0L)).longValue();

        double accuracy = 0.0;
        long total = (confirmedFraud != null ? confirmedFraud : 0)
                   + (falsePositives != null ? falsePositives : 0);
        if (total > 0) {
            accuracy = ((double) confirmedFraud / total) * 100;
        }

        return new MetricsResponse(
            totalTransactions != null ? totalTransactions : 0L,
            totalAccounts != null ? totalAccounts : 0L,
            totalAlerts != null ? totalAlerts : 0L,
            confirmedFraud != null ? confirmedFraud : 0L,
            falsePositives != null ? falsePositives : 0L,
            escalated != null ? escalated : 0L,
            Math.round(accuracy * 100.0) / 100.0,
            avgDetectionTime != null ? avgDetectionTime : 0.0,
            cycleDetections != null ? cycleDetections : 0L,
            structuringDetections != null ? structuringDetections : 0L,
            rapidMovementDetections != null ? rapidMovementDetections : 0L,
            muleDetections != null ? muleDetections : 0L
        );
    }
}
package com.fingraph.repository;

import com.fingraph.model.Alert;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface AlertRepository extends Neo4jRepository<Alert, Long> {

    Optional<Alert> findByAlertId(String alertId);

    List<Alert> findByAccountId(String accountId);

    List<Alert> findByStatus(String status);

    List<Alert> findByRiskLevel(String riskLevel);

    @Query("""
        MATCH (a:Alert)
        WHERE a.status = 'OPEN' OR a.status = 'UNDER_REVIEW'
        RETURN a ORDER BY a.riskScore DESC
        """)
    List<Alert> findOpenAlerts();

    @Query("""
        MATCH (a:Alert)
        WHERE a.riskLevel = 'HIGH' AND a.status = 'OPEN'
        RETURN a ORDER BY a.createdAt DESC
        """)
    List<Alert> findHighRiskOpenAlerts();

    @Query("MATCH (a:Alert) RETURN count(a)")
    Long countAllAlerts();

    @Query("MATCH (a:Alert) WHERE a.status = 'RESOLVED' AND a.resolution = 'BLOCKED' RETURN count(a)")
    Long countConfirmedFraud();

    @Query("MATCH (a:Alert) WHERE a.status = 'RESOLVED' AND a.resolution = 'CLEARED' RETURN count(a)")
    Long countFalsePositives();

    @Query("MATCH (a:Alert) WHERE a.status = 'RESOLVED' AND a.resolution = 'ESCALATED_TO_ADMIN' RETURN count(a)")
    Long countEscalated();

    @Query("MATCH (a:Alert) WHERE a.timeToDetectMs IS NOT NULL RETURN avg(a.timeToDetectMs)")
    Double avgDetectionTime();

    @Query("""
        MATCH (a:Alert)
        WHERE a.createdAt >= $since
        RETURN a ORDER BY a.createdAt DESC
        """)
    List<Alert> findAlertsAfter(LocalDateTime since);

    @Query("MATCH (a:Alert) WHERE a.detectedPatterns CONTAINS 'CYCLE' RETURN count(a)")
    Long countCycleDetections();

    @Query("MATCH (a:Alert) WHERE a.detectedPatterns CONTAINS 'STRUCTURING' RETURN count(a)")
    Long countStructuringDetections();

    @Query("MATCH (a:Alert) WHERE a.detectedPatterns CONTAINS 'RAPID_MOVEMENT' RETURN count(a)")
    Long countRapidMovementDetections();

    @Query("MATCH (a:Alert) WHERE a.detectedPatterns CONTAINS 'MULE' RETURN count(a)")
    Long countMuleDetections();

    @Query("""
        MATCH (a:Alert)
        WHERE a.accountId = $accountId AND a.status IN ['OPEN', 'UNDER_REVIEW', 'ESCALATED']
        RETURN a LIMIT 1
        """)
    Optional<Alert> findActiveAlertByAccountId(String accountId);
}
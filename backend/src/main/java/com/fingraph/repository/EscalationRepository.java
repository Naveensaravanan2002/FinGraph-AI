package com.fingraph.repository;

import com.fingraph.model.EscalationAction;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EscalationRepository extends Neo4jRepository<EscalationAction, Long> {

    Optional<EscalationAction> findByActionId(String actionId);

    List<EscalationAction> findByAccountId(String accountId);

    List<EscalationAction> findByStatus(String status);

    List<EscalationAction> findByRecommendedBy(String analystUsername);

    @Query("""
        MATCH (e:EscalationAction)
        WHERE e.status = 'PENDING_ADMIN'
        RETURN e ORDER BY e.createdAt DESC
        """)
    List<EscalationAction> findPendingAdminActions();

    @Query("""
        MATCH (e:EscalationAction)
        WHERE e.recommendedBy = $username
        RETURN e ORDER BY e.createdAt DESC
        """)
    List<EscalationAction> findByAnalyst(String username);
}
package com.fingraph.repository;

import com.fingraph.model.Account;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AccountRepository extends Neo4jRepository<Account, String> {

    Optional<Account> findByAccountId(String accountId);

    List<Account> findByStatus(String status);

    List<Account> findByRiskLevel(String riskLevel);

    List<Account> findByRiskScoreGreaterThanEqual(Integer riskScore);

    @Query("MATCH (a:Account) WHERE a.riskScore >= 70 RETURN a ORDER BY a.riskScore DESC")
    List<Account> findHighRiskAccounts();

    @Query("MATCH (a:Account) WHERE a.riskScore >= 41 AND a.riskScore < 70 RETURN a ORDER BY a.riskScore DESC")
    List<Account> findMediumRiskAccounts();

    @Query("""
        MATCH (a:Account {accountId: $accountId})-[:TRANSFER*1..5]->(b:Account)
        RETURN b
        """)
    List<Account> findConnectedAccounts(String accountId);

    @Query("""
        MATCH path = (a:Account)-[:TRANSFER*2..5]->(a)
        WHERE a.accountId = $accountId
        RETURN count(path) > 0
        """)
    Boolean hasCyclicPattern(String accountId);

    @Query("MATCH (a:Account) RETURN count(a)")
    Long countAllAccounts();

    @Query("MATCH (a:Account) WHERE a.status = 'BLOCKED' RETURN count(a)")
    Long countBlockedAccounts();

    @Query("MATCH (a:Account) WHERE a.status = 'FLAGGED' RETURN count(a)")
    Long countFlaggedAccounts();
}
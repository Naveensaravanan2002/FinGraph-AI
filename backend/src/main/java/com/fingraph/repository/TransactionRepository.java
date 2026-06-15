package com.fingraph.repository;

import com.fingraph.model.Transaction;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TransactionRepository extends Neo4jRepository<Transaction, Long> {

    List<Transaction> findByFromAccountIdOrToAccountId(String fromId, String toId);

    List<Transaction> findByFromAccountId(String fromAccountId);

    List<Transaction> findByToAccountId(String toAccountId);

    List<Transaction> findByFlagged(Boolean flagged);

    @Query("""
        MATCH (t:Transaction)
        WHERE t.fromAccountId = $accountId OR t.toAccountId = $accountId
        AND t.timestamp >= $startDate AND t.timestamp <= $endDate
        RETURN t ORDER BY t.timestamp DESC
        """)
    List<Transaction> findByAccountAndDateRange(
        String accountId,
        LocalDateTime startDate,
        LocalDateTime endDate
    );

    @Query("""
        MATCH (t:Transaction)
        WHERE t.fromAccountId = $accountId
        AND t.amount < 50000 AND t.amount > 40000
        AND t.timestamp > $since
        RETURN count(t)
        """)
    Long countStructuringTransactions(String accountId, LocalDateTime since);

    @Query("""
        MATCH (t1:Transaction)-[:NEXT]->(t2:Transaction)
        WHERE t1.fromAccountId = $accountId
        AND duration.between(t1.timestamp, t2.timestamp).minutes < 10
        RETURN count(t1)
        """)
    Long countRapidMovements(String accountId);

    @Query("MATCH (t:Transaction) RETURN count(t)")
    Long countAllTransactions();

    @Query("""
        MATCH (t:Transaction)
        WHERE t.timestamp >= $since
        RETURN t ORDER BY t.timestamp DESC
        """)
    List<Transaction> findRecentTransactions(LocalDateTime since);

    @Query("""
        MATCH (t:Transaction)
        WHERE t.fromAccountId = $accountId OR t.toAccountId = $accountId
        RETURN t ORDER BY t.timestamp DESC LIMIT 50
        """)
    List<Transaction> findLatestByAccount(String accountId);

    @Query("""
        MATCH (from:Account {accountId: $fromId})
        MATCH (to:Account {accountId: $toId})
        CREATE (from)-[:TRANSFER {
            transactionId: $txId,
            amount: $amount,
            timestamp: $timestamp,
            currency: $currency,
            flagged: $flagged,
            transactionType: 'TRANSFER'
        }]->(to)
        """)
    void createTransferRelationship(
        String fromId,
        String toId,
        String txId,
        Double amount,
        String timestamp,
        String currency,
        Boolean flagged
    );

    @Query("""
        MATCH ()-[t:TRANSFER {transactionId: $txId}]->()
        SET t.flagged = $flagged
        """)
    void updateTransferRelationshipFlagged(String txId, Boolean flagged);
}
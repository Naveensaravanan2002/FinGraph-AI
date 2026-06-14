package com.fingraph.simulator;

import com.fingraph.dto.TransactionRequest;
import com.fingraph.service.TransactionService;
import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
@EnableScheduling
public class TransactionSimulator {

    private final TransactionService transactionService;
    private final Driver neo4jDriver;
    private final Random random = new Random();

    private static final List<String> CLEAN_ACCOUNTS = List.of(
        "ACC001","ACC002","ACC003","ACC004","ACC005",
        "ACC006","ACC007","ACC008","ACC009","ACC010"
    );

    private static final List<String> SUSPICIOUS_ACCOUNTS = List.of(
        "ACC026","ACC027","ACC028","ACC029","ACC030",
        "ACC036","ACC037","ACC044","ACC045","ACC046"
    );

    public TransactionSimulator(TransactionService transactionService, Driver neo4jDriver) {
        this.transactionService = transactionService;
        this.neo4jDriver = neo4jDriver;
    }

    // Normal transaction every 30 seconds
    @Scheduled(fixedRate = 30000)
    public void simulateNormalTransaction() {
        String from = CLEAN_ACCOUNTS.get(random.nextInt(CLEAN_ACCOUNTS.size()));
        String to = CLEAN_ACCOUNTS.get(random.nextInt(CLEAN_ACCOUNTS.size()));
        if (from.equals(to)) return;

        TransactionRequest req = new TransactionRequest();
        req.setFromAccountId(from);
        req.setToAccountId(to);
        req.setAmount(1000 + random.nextDouble() * 50000);
        req.setCurrency("INR");
        req.setTransactionType("TRANSFER");
        try { transactionService.processTransaction(req); } catch (Exception ignored) {}
    }

    // Suspicious transaction every 2 minutes
    @Scheduled(fixedRate = 120000)
    public void simulateSuspiciousTransaction() {
        // Circular: ACC026 → ACC027 → ACC028 → ACC026
        double amount = 43000 + random.nextDouble() * 6000;
        try (Session session = neo4jDriver.session()) {
            createLiveTransfer(session, "ACC026", "ACC027", amount);
            Thread.sleep(1000);
            createLiveTransfer(session, "ACC027", "ACC028", amount * 0.99);
            Thread.sleep(1000);
            createLiveTransfer(session, "ACC028", "ACC026", amount * 0.98);
        } catch (Exception ignored) {}
    }

    // Structuring every 3 minutes
    @Scheduled(fixedRate = 180000)
    public void simulateStructuring() {
        try (Session session = neo4jDriver.session()) {
            for (int i = 0; i < 4; i++) {
                double amount = 41000 + random.nextDouble() * 8000;
                String target = CLEAN_ACCOUNTS.get(random.nextInt(CLEAN_ACCOUNTS.size()));
                createLiveTransfer(session, "ACC044", target, amount);
                Thread.sleep(500);
            }
        } catch (Exception ignored) {}
    }

    private void createLiveTransfer(Session session, String from, String to, double amount) {
        String txId = UUID.randomUUID().toString();
        session.run(
            "MATCH (a:Account {accountId: $from}) " +
            "MATCH (b:Account {accountId: $to}) " +
            "CREATE (a)-[:TRANSFER {transactionId: $txId, amount: $amount, " +
            "timestamp: toString(datetime()), currency: 'INR', flagged: true}]->(b)",
            Map.of("from", from, "to", to, "txId", txId, "amount", amount)
        );

        TransactionRequest req = new TransactionRequest();
        req.setFromAccountId(from);
        req.setToAccountId(to);
        req.setAmount(amount);
        req.setCurrency("INR");
        req.setTransactionType("TRANSFER");
        try { transactionService.processTransaction(req); } catch (Exception ignored) {}
    }
}
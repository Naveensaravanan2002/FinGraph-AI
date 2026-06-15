package com.fingraph.simulator;

import com.fingraph.dto.TransactionRequest;
import com.fingraph.service.TransactionService;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class TransactionSimulator {

    private final TransactionService transactionService;
    private final Random random = new Random();

    public TransactionSimulator(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    public void generateNormalTransaction() {
        // Pick clean accounts from ACC013-ACC030 as sender and ACC031-ACC060 as receiver to isolate from hot accounts
        int fromIdx = random.nextInt(18) + 13;
        int toIdx = random.nextInt(30) + 31;
        String from = String.format("ACC%03d", fromIdx);
        String to = String.format("ACC%03d", toIdx);
        double amount = 1000.0 + random.nextDouble() * 29000.0;

        processSimulatedTransaction(from, to, amount);
    }

    public void generateCircularPattern() {
        // Pick new clean accounts to execute circular pattern (e.g. ACC010 -> ACC011 -> ACC012 -> ACC010)
        double amount = 44000.0 + random.nextDouble() * 5000.0;
        try {
            processSimulatedTransaction("ACC010", "ACC011", amount);
            Thread.sleep(100);
            processSimulatedTransaction("ACC011", "ACC012", amount * 0.99);
            Thread.sleep(100);
            processSimulatedTransaction("ACC012", "ACC010", amount * 0.98);
        } catch (Exception ignored) {}
    }

    public void generateMulePattern() {
        // Mule: ACC015. Receives 5 transfers, immediately forwards them
        String mule = "ACC015";
        double amount = 25000.0;
        try {
            for (int i = 1; i <= 5; i++) {
                String clean = String.format("ACC%03d", i + 1); // ACC002-ACC006
                processSimulatedTransaction(clean, mule, amount);
                Thread.sleep(100);
                processSimulatedTransaction(mule, clean, amount * 0.95);
                Thread.sleep(100);
            }
        } catch (Exception ignored) {}
    }

    public void generateStructuringPattern() {
        // Structuring: ACC020. Receives 5 transfers, and sends 4 structuring transfers to ACC026, which forwards them to ACC031-ACC034 to establish a chain (Rapid Movement)
        String sender = "ACC020";
        try {
            // Receives 5 transfers to establish incoming volume and mule profile
            for (int i = 1; i <= 5; i++) {
                String source = String.format("ACC%03d", i);
                processSimulatedTransaction(source, sender, 30000.0);
                Thread.sleep(100);
            }
            // Sends 4 structuring transfers to ACC026
            for (int i = 1; i <= 4; i++) {
                double amount = 41000.0 + random.nextDouble() * 8000.0;
                processSimulatedTransaction(sender, "ACC026", amount);
                Thread.sleep(100);
            }
            // ACC026 forwards to ACC031-ACC034 to create 2-hop chains starting at ACC020
            for (int i = 1; i <= 4; i++) {
                String target = String.format("ACC%03d", i + 30);
                processSimulatedTransaction("ACC026", target, 40000.0);
                Thread.sleep(100);
            }
            // Trigger a final transaction from ACC020 to force re-evaluation of its risk now that the chains are created
            processSimulatedTransaction(sender, "ACC031", 1000.0);
        } catch (Exception ignored) {}
    }

    public void generateRapidMovementPattern() {
        // Rapid chain: ACC025. Receives 5 transfers, sends 5 to ACC026, which fans out to ACC027-ACC029, and ACC029 sends back to ACC025 to close a loop.
        try {
            // 1. Receives 5 transfers
            for (int i = 1; i <= 5; i++) {
                processSimulatedTransaction(String.format("ACC%03d", i), "ACC025", 20000.0);
                Thread.sleep(100);
            }
            // 2. Sends 5 transfers to ACC026
            for (int i = 1; i <= 5; i++) {
                processSimulatedTransaction("ACC025", "ACC026", 19000.0);
                Thread.sleep(100);
            }
            // 3. ACC026 sends to ACC027, ACC028, ACC029
            processSimulatedTransaction("ACC026", "ACC027", 18000.0);
            Thread.sleep(100);
            processSimulatedTransaction("ACC026", "ACC028", 18000.0);
            Thread.sleep(100);
            processSimulatedTransaction("ACC026", "ACC029", 18000.0);
            Thread.sleep(100);
            // 4. Close cycle: ACC029 sends back to ACC025
            processSimulatedTransaction("ACC029", "ACC025", 17000.0);
        } catch (Exception ignored) {}
    }

    private void processSimulatedTransaction(String from, String to, double amount) {
        TransactionRequest req = new TransactionRequest();
        req.setFromAccountId(from);
        req.setToAccountId(to);
        req.setAmount(amount);
        req.setCurrency("INR");
        req.setTransactionType("TRANSFER");
        try { transactionService.processTransaction(req); } catch (Exception ignored) {}
    }
}
package com.fingraph.service;

import com.fingraph.dto.RiskResponse;
import com.fingraph.dto.TransactionRequest;
import com.fingraph.dto.AlertResponse;
import com.fingraph.fraud.RiskScoringService;
import com.fingraph.model.Account;
import com.fingraph.model.Alert;
import com.fingraph.model.Transaction;
import com.fingraph.repository.AccountRepository;
import com.fingraph.repository.AlertRepository;
import com.fingraph.repository.TransactionRepository;
import com.fingraph.websocket.AlertWebSocketService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;
    private final AlertRepository alertRepository;
    private final RiskScoringService riskScoringService;
    private final AlertWebSocketService webSocketService;

    public TransactionService(TransactionRepository transactionRepository,
                               AccountRepository accountRepository,
                               AlertRepository alertRepository,
                               RiskScoringService riskScoringService,
                               AlertWebSocketService webSocketService) {
        this.transactionRepository = transactionRepository;
        this.accountRepository = accountRepository;
        this.alertRepository = alertRepository;
        this.riskScoringService = riskScoringService;
        this.webSocketService = webSocketService;
    }

    public Transaction processTransaction(TransactionRequest request) {
        long startTime = System.currentTimeMillis();

        // Save transaction
        Transaction transaction = new Transaction();
        transaction.setTransactionId(UUID.randomUUID().toString());
        transaction.setFromAccountId(request.getFromAccountId());
        transaction.setToAccountId(request.getToAccountId());
        transaction.setAmount(request.getAmount());
        transaction.setCurrency(request.getCurrency());
        transaction.setTimestamp(LocalDateTime.now());
        transaction.setTransactionType(request.getTransactionType());
        transaction.setStatus("COMPLETED");
        transaction.setFlagged(false);
        transaction.setRiskScore(0);

        transactionRepository.save(transaction);

        // Run fraud detection on both accounts
        analyzeAccount(request.getFromAccountId(), startTime);
        analyzeAccount(request.getToAccountId(), startTime);

        return transaction;
    }

    private void analyzeAccount(String accountId, long startTime) {
        accountRepository.findByAccountId(accountId).ifPresent(account -> {
            if ("BLOCKED".equals(account.getStatus())) return;

            RiskResponse risk = riskScoringService.calculateRisk(accountId);

            // Update account risk
            account.setRiskScore(risk.getRiskScore());
            account.setRiskLevel(risk.getRiskLevel());
            account.setLastActivityAt(LocalDateTime.now());

            if (risk.getRiskScore() >= 41) {
                account.setStatus(risk.getRiskScore() >= 70 ? "FLAGGED" : "UNDER_REVIEW");
                account.setFlagReason(String.join(", ", risk.getReasons()));

                // Create alert
                Alert alert = new Alert();
                alert.setAlertId(UUID.randomUUID().toString());
                alert.setAccountId(accountId);
                alert.setRiskScore(risk.getRiskScore());
                alert.setRiskLevel(risk.getRiskLevel());
                alert.setDetectedPatterns(String.join(",", risk.getDetectedPatterns()));
                alert.setMessage("Suspicious activity detected on account " + accountId);
                alert.setAlertType(risk.getRiskScore() >= 70 ? "HIGH_RISK" : "MEDIUM_RISK");
                alert.setStatus("OPEN");
                alert.setCreatedAt(LocalDateTime.now());
                alert.setTimeToDetectMs(System.currentTimeMillis() - startTime);

                alertRepository.save(alert);

                // Send WebSocket notification
                AlertResponse alertResponse = new AlertResponse(
                    alert.getAlertId(),
                    alert.getAccountId(),
                    alert.getAlertType(),
                    alert.getMessage(),
                    alert.getRiskScore(),
                    alert.getRiskLevel(),
                    alert.getDetectedPatterns(),
                    alert.getStatus(),
                    alert.getCreatedAt(),
                    alert.getTimeToDetectMs()
                );

                webSocketService.sendAlert(alertResponse);
                if ("HIGH".equals(risk.getRiskLevel())) {
                    webSocketService.sendHighRiskAlert(alertResponse);
                }
            }

            accountRepository.save(account);
        });
    }

    public List<Transaction> getAccountTransactions(String accountId) {
        return transactionRepository.findByFromAccountIdOrToAccountId(
            accountId, accountId);
    }

    public List<Transaction> getAccountTransactionsByDateRange(
            String accountId,
            LocalDateTime startDate,
            LocalDateTime endDate) {
        return transactionRepository.findByAccountAndDateRange(
            accountId, startDate, endDate);
    }

    public List<Transaction> getRecentTransactions() {
        return transactionRepository.findRecentTransactions(
            LocalDateTime.now().minusHours(24));
    }
}
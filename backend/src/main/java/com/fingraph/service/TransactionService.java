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
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.Optional;
import java.util.Set;
import java.util.LinkedHashSet;
import java.util.Arrays;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;
    private final AlertRepository alertRepository;
    private final RiskScoringService riskScoringService;
    private final AlertWebSocketService webSocketService;
    private boolean seedingMode = false;

    public void setSeedingMode(boolean seedingMode) {
        this.seedingMode = seedingMode;
    }

    public boolean isSeedingMode() {
        return this.seedingMode;
    }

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

    @Transactional("transactionManager")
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

        transaction = transactionRepository.save(transaction);

        // Create the Neo4j :TRANSFER relationship
        transactionRepository.createTransferRelationship(
            transaction.getFromAccountId(),
            transaction.getToAccountId(),
            transaction.getTransactionId(),
            transaction.getAmount(),
            transaction.getTimestamp().toString(),
            transaction.getCurrency(),
            false
        );

        // Run fraud detection on both accounts
        boolean fromSuspicious = analyzeAccount(request.getFromAccountId(), startTime);
        boolean toSuspicious = analyzeAccount(request.getToAccountId(), startTime);

        if (fromSuspicious || toSuspicious) {
            transaction.setFlagged(true);
            transactionRepository.save(transaction);
            transactionRepository.updateTransferRelationshipFlagged(transaction.getTransactionId(), true);
        }

        return transaction;
    }

    private boolean analyzeAccount(String accountId, long startTime) {
        final boolean[] isSuspicious = {false};
        accountRepository.findByAccountId(accountId).ifPresent(account -> {
            if ("BLOCKED".equals(account.getStatus())) return;

            RiskResponse risk = riskScoringService.calculateRisk(accountId);

            // Update account risk
            account.setRiskScore(risk.getRiskScore());
            account.setRiskLevel(risk.getRiskLevel());
            account.setLastActivityAt(LocalDateTime.now());
            account.setDetectedPatterns(risk.getDetectedPatterns() != null && !risk.getDetectedPatterns().isEmpty()
                ? String.join(",", risk.getDetectedPatterns())
                : null);
            account.setIsMule(risk.getDetectedPatterns() != null && risk.getDetectedPatterns().contains("MULE"));

            if (risk.getRiskScore() >= 41) {
                isSuspicious[0] = true;
                account.setStatus(risk.getRiskScore() >= 70 ? "FLAGGED" : "UNDER_REVIEW");
                account.setFlagReason(String.join(", ", risk.getReasons()));

                Optional<Alert> existingAlertOpt = alertRepository.findActiveAlertByAccountId(accountId);
                Alert alert;
                boolean hasChanged = true;

                if (existingAlertOpt.isPresent()) {
                    alert = existingAlertOpt.get();

                    String existingPatterns = alert.getDetectedPatterns();
                    Set<String> patternsSet = new LinkedHashSet<>();
                    if (existingPatterns != null && !existingPatterns.isEmpty()) {
                        patternsSet.addAll(Arrays.asList(existingPatterns.split(",")));
                    }
                    int initialPatternsSize = patternsSet.size();
                    patternsSet.addAll(risk.getDetectedPatterns());
                    String mergedPatternsStr = String.join(",", patternsSet);

                    // Check if critical risk properties or patterns actually changed
                    if (alert.getRiskScore() == risk.getRiskScore() &&
                        alert.getRiskLevel().equals(risk.getRiskLevel()) &&
                        patternsSet.size() == initialPatternsSize) {
                        hasChanged = false;
                    }

                    alert.setRiskScore(risk.getRiskScore());
                    alert.setRiskLevel(risk.getRiskLevel());
                    alert.setAlertType(risk.getRiskScore() >= 70 ? "HIGH_RISK" : "MEDIUM_RISK");
                    alert.setDetectedPatterns(mergedPatternsStr);
                    alert.setMessage("Suspicious activity detected on account " + accountId);
                    alert.setTimeToDetectMs(System.currentTimeMillis() - startTime);
                } else {
                    alert = new Alert();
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
                }

                alertRepository.save(alert);

                if (hasChanged && !seedingMode) {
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

                    if ("HIGH".equals(risk.getRiskLevel())) {
                        webSocketService.sendHighRiskAlert(alertResponse);
                    } else {
                        webSocketService.sendAlert(alertResponse);
                    }
                }
            }

            accountRepository.save(account);
        });
        return isSuspicious[0];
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
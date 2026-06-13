package com.fingraph.service;

import com.fingraph.dto.MetricsResponse;
import com.fingraph.repository.AccountRepository;
import com.fingraph.repository.AlertRepository;
import com.fingraph.repository.TransactionRepository;
import org.springframework.stereotype.Service;

@Service
public class MetricsService {

    private final AccountRepository accountRepository;
    private final AlertRepository alertRepository;
    private final TransactionRepository transactionRepository;

    public MetricsService(AccountRepository accountRepository,
                          AlertRepository alertRepository,
                          TransactionRepository transactionRepository) {
        this.accountRepository = accountRepository;
        this.alertRepository = alertRepository;
        this.transactionRepository = transactionRepository;
    }

    public MetricsResponse getMetrics() {
        Long totalTransactions = transactionRepository.countAllTransactions();
        Long totalAccounts = accountRepository.countAllAccounts();
        Long totalAlerts = alertRepository.countAllAlerts();
        Long confirmedFraud = alertRepository.countConfirmedFraud();
        Long falsePositives = alertRepository.countFalsePositives();
        Long escalated = alertRepository.countEscalated();
        Double avgDetectionTime = alertRepository.avgDetectionTime();
        Long cycleDetections = alertRepository.countCycleDetections();
        Long structuringDetections = alertRepository.countStructuringDetections();
        Long rapidMovementDetections = alertRepository.countRapidMovementDetections();
        Long muleDetections = alertRepository.countMuleDetections();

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
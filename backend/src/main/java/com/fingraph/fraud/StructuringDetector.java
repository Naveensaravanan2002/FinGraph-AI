package com.fingraph.fraud;

import com.fingraph.repository.TransactionRepository;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class StructuringDetector {

    private final TransactionRepository transactionRepository;

    public StructuringDetector(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    public boolean detect(String accountId) {
        try {
            LocalDateTime oneHourAgo = LocalDateTime.now().minusHours(1);
            Long count = transactionRepository
                .countStructuringTransactions(accountId, oneHourAgo);
            return count != null && count >= 3;
        } catch (Exception e) {
            return false;
        }
    }

    public int getScore() {
        return 25;
    }

    public String getPatternName() {
        return "STRUCTURING";
    }

    public String getReason() {
        return "Multiple transactions just below reporting threshold detected within 1 hour (smurfing)";
    }
}
package com.fingraph.fraud;

import com.fingraph.repository.TransactionRepository;
import org.springframework.stereotype.Component;

@Component
public class RapidMovementDetector {

    private final TransactionRepository transactionRepository;

    public RapidMovementDetector(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    public boolean detect(String accountId) {
        try {
            Long count = transactionRepository.countRapidMovements(accountId);
            return count != null && count >= 2;
        } catch (Exception e) {
            return false;
        }
    }

    public int getScore() {
        return 25;
    }

    public String getPatternName() {
        return "RAPID_MOVEMENT";
    }

    public String getReason() {
        return "Funds moved rapidly through multiple accounts within 10 minutes (layering detected)";
    }
}
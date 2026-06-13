package com.fingraph.fraud;

import com.fingraph.repository.TransactionRepository;
import org.springframework.stereotype.Component;

import java.util.List;
import com.fingraph.model.Transaction;

@Component
public class MuleDetector {

    private final TransactionRepository transactionRepository;

    public MuleDetector(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    public boolean detect(String accountId) {
        try {
            List<Transaction> incoming = transactionRepository
                .findByToAccountId(accountId);
            List<Transaction> outgoing = transactionRepository
                .findByFromAccountId(accountId);

            if (incoming.isEmpty() || outgoing.isEmpty()) return false;

            // Mule behavior: receives and immediately forwards
            // High ratio of outgoing to incoming
            double ratio = (double) outgoing.size() / incoming.size();

            // Check if amounts are similar (pass-through behavior)
            double totalIn = incoming.stream()
                .mapToDouble(Transaction::getAmount).sum();
            double totalOut = outgoing.stream()
                .mapToDouble(Transaction::getAmount).sum();

            double amountRatio = totalOut / totalIn;

            return ratio >= 0.8 && amountRatio >= 0.7;
        } catch (Exception e) {
            return false;
        }
    }

    public int getScore() {
        return 20;
    }

    public String getPatternName() {
        return "MULE";
    }

    public String getReason() {
        return "Account shows mule behavior: receives and immediately forwards funds with no real economic activity";
    }
}
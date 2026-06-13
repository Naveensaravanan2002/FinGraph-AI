package com.fingraph.fraud;

import com.fingraph.repository.AccountRepository;
import org.springframework.stereotype.Component;

@Component
public class CycleDetector {

    private final AccountRepository accountRepository;

    public CycleDetector(AccountRepository accountRepository) {
        this.accountRepository = accountRepository;
    }

    public boolean detect(String accountId) {
        try {
            Boolean result = accountRepository.hasCyclicPattern(accountId);
            return result != null && result;
        } catch (Exception e) {
            return false;
        }
    }

    public int getScore() {
        return 30;
    }

    public String getPatternName() {
        return "CYCLE";
    }

    public String getReason() {
        return "Account is part of a circular transaction loop (layering behavior detected)";
    }
}
package com.fingraph.service;

import com.fingraph.model.Account;
import com.fingraph.repository.AccountRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AccountService {

    private final AccountRepository accountRepository;

    public AccountService(AccountRepository accountRepository) {
        this.accountRepository = accountRepository;
    }

    public Account getAccount(String accountId) {
        return accountRepository.findByAccountId(accountId)
            .orElseThrow(() -> new RuntimeException("Account not found: " + accountId));
    }

    public List<Account> getAllAccounts() {
        return accountRepository.findAll();
    }

    public List<Account> getHighRiskAccounts() {
        return accountRepository.findHighRiskAccounts();
    }

    public List<Account> getMediumRiskAccounts() {
        return accountRepository.findMediumRiskAccounts();
    }

    public List<Account> getAccountsByStatus(String status) {
        return accountRepository.findByStatus(status);
    }

    public Account saveAccount(Account account) {
        return accountRepository.save(account);
    }

    public List<Account> getConnectedAccounts(String accountId) {
        return accountRepository.findConnectedAccounts(accountId);
    }

    public Account blockAccount(String accountId, String blockedBy) {
        Account account = getAccount(accountId);
        account.setStatus("BLOCKED");
        account.setBlockedBy(blockedBy);
        return accountRepository.save(account);
    }

    public Account flagAccount(String accountId, String reason) {
        Account account = getAccount(accountId);
        account.setStatus("FLAGGED");
        account.setFlagReason(reason);
        return accountRepository.save(account);
    }

    public Account clearAccount(String accountId, String clearedBy) {
        Account account = getAccount(accountId);
        account.setStatus("ACTIVE");
        account.setRiskScore(0);
        account.setRiskLevel("LOW");
        account.setFlagReason(null);
        account.setApprovedBy(clearedBy);
        return accountRepository.save(account);
    }
}
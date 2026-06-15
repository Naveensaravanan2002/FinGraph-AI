package com.fingraph.service;

import com.fingraph.model.Account;
import com.fingraph.repository.AccountRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.time.LocalDateTime;

@Service
public class AccountService {

    private final AccountRepository accountRepository;
    private final com.fingraph.repository.AlertRepository alertRepository;
    private final com.fingraph.repository.EscalationRepository escalationRepository;

    public AccountService(AccountRepository accountRepository,
                          com.fingraph.repository.AlertRepository alertRepository,
                          com.fingraph.repository.EscalationRepository escalationRepository) {
        this.accountRepository = accountRepository;
        this.alertRepository = alertRepository;
        this.escalationRepository = escalationRepository;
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
        account.setLastClearedAt(LocalDateTime.now());
        account.setDetectedPatterns(null);
        return accountRepository.save(account);
    }

    public Account directBlockAccount(String accountId, String adminUsername, String reason) {
        Account account = blockAccount(accountId, adminUsername);
        
        // Resolve all active alerts for this account
        alertRepository.findByAccountId(accountId).forEach(alert -> {
            if (!"RESOLVED".equals(alert.getStatus())) {
                alert.setStatus("RESOLVED");
                alert.setResolution("BLOCKED");
                alert.setResolvedBy(adminUsername);
                alert.setResolvedAt(LocalDateTime.now());
                alertRepository.save(alert);
            }
        });
        
        auditEmergencyAction(accountId, adminUsername, "EMERGENCY_BLOCK", reason);
        return account;
    }

    public Account directClearAccount(String accountId, String adminUsername, String reason) {
        Account account = clearAccount(accountId, adminUsername);
        
        // Resolve all active alerts for this account
        alertRepository.findByAccountId(accountId).forEach(alert -> {
            if (!"RESOLVED".equals(alert.getStatus())) {
                alert.setStatus("RESOLVED");
                alert.setResolution("CLEARED");
                alert.setResolvedBy(adminUsername);
                alert.setResolvedAt(LocalDateTime.now());
                alertRepository.save(alert);
            }
        });
        
        auditEmergencyAction(accountId, adminUsername, "EMERGENCY_CLEAR", reason);
        return account;
    }

    public Account directUnblockAccount(String accountId, String adminUsername, String reason) {
        Account account = clearAccount(accountId, adminUsername);
        
        // Resolve all active alerts for this account
        alertRepository.findByAccountId(accountId).forEach(alert -> {
            if (!"RESOLVED".equals(alert.getStatus())) {
                alert.setStatus("RESOLVED");
                alert.setResolution("CLEARED");
                alert.setResolvedBy(adminUsername);
                alert.setResolvedAt(LocalDateTime.now());
                alertRepository.save(alert);
            }
        });
        
        auditEmergencyAction(accountId, adminUsername, "EMERGENCY_UNBLOCK", reason);
        return account;
    }

    private void auditEmergencyAction(String accountId, String adminUsername, String actionType, String reason) {
        com.fingraph.model.EscalationAction audit = new com.fingraph.model.EscalationAction();
        audit.setActionId(java.util.UUID.randomUUID().toString());
        audit.setAccountId(accountId);
        audit.setAlertId("EMERGENCY");
        audit.setRecommendedBy(adminUsername);
        audit.setRecommendation(actionType);
        audit.setAnalystNote("Emergency override action initiated by admin.");
        audit.setStatus("APPROVED");
        audit.setReviewedBy(adminUsername);
        audit.setAdminNote(reason != null ? reason : "No reason provided.");
        audit.setCreatedAt(LocalDateTime.now());
        audit.setReviewedAt(LocalDateTime.now());
        escalationRepository.save(audit);
    }
}
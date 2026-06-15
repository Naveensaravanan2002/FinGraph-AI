package com.fingraph.controller;

import com.fingraph.dto.RiskResponse;
import com.fingraph.fraud.RiskScoringService;
import com.fingraph.model.Account;
import com.fingraph.service.AccountService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Arrays;
import java.util.Collections;

@RestController
@RequestMapping("/api/accounts")
@CrossOrigin(origins = "*")
public class AccountController {

    private final AccountService accountService;
    private final RiskScoringService riskScoringService;

    public AccountController(AccountService accountService,
                              RiskScoringService riskScoringService) {
        this.accountService = accountService;
        this.riskScoringService = riskScoringService;
    }

    @GetMapping
    public ResponseEntity<List<Account>> getAllAccounts() {
        return ResponseEntity.ok(accountService.getAllAccounts());
    }

    @GetMapping("/{accountId}")
    public ResponseEntity<Account> getAccount(
            @PathVariable String accountId) {
        return ResponseEntity.ok(accountService.getAccount(accountId));
    }

    @GetMapping("/{accountId}/risk")
    public ResponseEntity<RiskResponse> getAccountRisk(
            @PathVariable String accountId) {
        Account account = accountService.getAccount(accountId);
        
        List<String> patterns = account.getDetectedPatterns() != null && !account.getDetectedPatterns().isEmpty()
            ? Arrays.asList(account.getDetectedPatterns().split(","))
            : Collections.emptyList();
            
        List<String> reasons = account.getFlagReason() != null && !account.getFlagReason().isEmpty()
            ? Arrays.asList(account.getFlagReason().split(", "))
            : Collections.emptyList();
            
        RiskResponse response = new RiskResponse(
            account.getAccountId(),
            account.getRiskScore() != null ? account.getRiskScore() : 0,
            account.getRiskLevel() != null ? account.getRiskLevel() : "LOW",
            patterns,
            reasons,
            0L
        );
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{accountId}/connected")
    public ResponseEntity<List<Account>> getConnectedAccounts(
            @PathVariable String accountId) {
        return ResponseEntity.ok(
            accountService.getConnectedAccounts(accountId));
    }

    @GetMapping("/high-risk")
    public ResponseEntity<List<Account>> getHighRiskAccounts() {
        return ResponseEntity.ok(accountService.getHighRiskAccounts());
    }

    @GetMapping("/medium-risk")
    public ResponseEntity<List<Account>> getMediumRiskAccounts() {
        return ResponseEntity.ok(accountService.getMediumRiskAccounts());
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<Account>> getAccountsByStatus(
            @PathVariable String status) {
        return ResponseEntity.ok(accountService.getAccountsByStatus(status));
    }
}
package com.fingraph;

import com.fingraph.model.Account;
import com.fingraph.model.Alert;
import com.fingraph.model.Transaction;
import com.fingraph.repository.AccountRepository;
import com.fingraph.repository.AlertRepository;
import com.fingraph.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DbStatsRunner {

    private final AccountRepository accountRepository;
    private final AlertRepository alertRepository;
    private final TransactionRepository transactionRepository;

    @Value("${fingraph.audit.exit-after-run:false}")
    private boolean exitAfterRun;

    public DbStatsRunner(AccountRepository accountRepository,
                         AlertRepository alertRepository,
                         TransactionRepository transactionRepository) {
        this.accountRepository = accountRepository;
        this.alertRepository = alertRepository;
        this.transactionRepository = transactionRepository;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Order(2)
    public void run(ApplicationReadyEvent event) {
        System.out.println("=========================================");
        System.out.println("DB STATS STARTUP AUDIT:");
        
        long totalAccounts = accountRepository.countAllAccounts();
        long totalTransactions = transactionRepository.countAllTransactions();
        long totalAlerts = alertRepository.countAllAlerts();
        
        System.out.println("Total Accounts: " + totalAccounts);
        System.out.println("Total Transactions: " + totalTransactions);
        System.out.println("Total Alerts: " + totalAlerts);
        
        // Count accounts by risk level
        long highRisk = accountRepository.findByRiskLevel("HIGH").size();
        long medRisk = accountRepository.findByRiskLevel("MEDIUM").size();
        long lowRisk = accountRepository.findByRiskLevel("LOW").size();
        
        System.out.println("Account Risk Distribution:");
        System.out.println("  HIGH: " + highRisk);
        System.out.println("  MEDIUM: " + medRisk);
        System.out.println("  LOW: " + lowRisk);
        
        // List alerts status
        long openAlerts = alertRepository.findByStatus("OPEN").size();
        long resolvedAlerts = alertRepository.findByStatus("RESOLVED").size();
        System.out.println("Alert Status Distribution:");
        System.out.println("  OPEN: " + openAlerts);
        System.out.println("  RESOLVED: " + resolvedAlerts);
        
        System.out.println("=========================================");
        
        if (exitAfterRun) {
            System.out.println("🚪 Exiting JVM as fingraph.audit.exit-after-run is set to true.");
            System.exit(0);
        } else {
            System.out.println("🟢 Web server remaining alive. Endpoints are active on port " + System.getProperty("server.port", "8080"));
        }
    }
}

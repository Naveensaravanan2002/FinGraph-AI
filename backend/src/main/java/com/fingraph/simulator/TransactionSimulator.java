package com.fingraph.simulator;

import com.fingraph.dto.TransactionRequest;
import com.fingraph.model.Account;
import com.fingraph.repository.AccountRepository;
import com.fingraph.service.TransactionService;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Random;
import java.util.UUID;

@Component
@EnableScheduling
public class TransactionSimulator {

    private final TransactionService transactionService;
    private final AccountRepository accountRepository;
    private final Random random = new Random();

    private static final List<String> NORMAL_ACCOUNTS = Arrays.asList(
        "ACC001", "ACC002", "ACC003", "ACC004", "ACC005"
    );

    private static final List<String> SUSPICIOUS_ACCOUNTS = Arrays.asList(
        "ACC006", "ACC007", "ACC008", "ACC009", "ACC010"
    );

    public TransactionSimulator(TransactionService transactionService,
                                  AccountRepository accountRepository) {
        this.transactionService = transactionService;
        this.accountRepository = accountRepository;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void seedInitialAccounts() {
        List<String> allAccounts = Arrays.asList(
            "ACC001", "ACC002", "ACC003", "ACC004", "ACC005",
            "ACC006", "ACC007", "ACC008", "ACC009", "ACC010"
        );

        String[] names = {
            "Ravi Kumar", "Priya Sharma", "Arjun Singh", "Meena Patel",
            "Vikram Nair", "Shell Corp X", "Offshore Ltd", "Mule Account A",
            "Layering Entity B", "Smurfing Network C"
        };

        String[] types = {
            "PERSONAL", "PERSONAL", "PERSONAL", "PERSONAL", "PERSONAL",
            "BUSINESS", "OFFSHORE", "PERSONAL", "BUSINESS", "PERSONAL"
        };

        for (int i = 0; i < allAccounts.size(); i++) {
            String accountId = allAccounts.get(i);
            if (accountRepository.findByAccountId(accountId).isEmpty()) {
                Account account = new Account();
                account.setAccountId(accountId);
                account.setOwnerName(names[i]);
                account.setEmail(accountId.toLowerCase() + "@bank.com");
                account.setAccountType(types[i]);
                account.setBalance(random.nextDouble() * 1000000);
                account.setStatus("ACTIVE");
                account.setRiskScore(0);
                account.setRiskLevel("LOW");
                account.setCreatedAt(LocalDateTime.now().minusDays(random.nextInt(365)));
                account.setLastActivityAt(LocalDateTime.now());
                account.setIsMule(false);
                accountRepository.save(account);
            }
        }
    }

    // Normal transaction every 30 seconds
    @Scheduled(fixedRate = 30000)
    public void simulateNormalTransaction() {
        String from = NORMAL_ACCOUNTS.get(random.nextInt(NORMAL_ACCOUNTS.size()));
        String to = NORMAL_ACCOUNTS.get(random.nextInt(NORMAL_ACCOUNTS.size()));
        if (from.equals(to)) return;

        TransactionRequest request = new TransactionRequest();
        request.setFromAccountId(from);
        request.setToAccountId(to);
        request.setAmount(1000 + random.nextDouble() * 50000);
        request.setCurrency("INR");
        request.setTransactionType("TRANSFER");

        try {
            transactionService.processTransaction(request);
        } catch (Exception e) {
            // ignore
        }
    }

    // Suspicious circular transaction every 2 minutes
    @Scheduled(fixedRate = 120000)
    public void simulateCircularTransaction() {
        try {
            // A -> B -> C -> A (circular pattern)
            double amount = 45000 + random.nextDouble() * 4000;

            TransactionRequest t1 = new TransactionRequest();
            t1.setFromAccountId("ACC006");
            t1.setToAccountId("ACC007");
            t1.setAmount(amount);
            t1.setCurrency("INR");
            t1.setTransactionType("TRANSFER");
            transactionService.processTransaction(t1);

            Thread.sleep(1000);

            TransactionRequest t2 = new TransactionRequest();
            t2.setFromAccountId("ACC007");
            t2.setToAccountId("ACC008");
            t2.setAmount(amount - 500);
            t2.setCurrency("INR");
            t2.setTransactionType("TRANSFER");
            transactionService.processTransaction(t2);

            Thread.sleep(1000);

            TransactionRequest t3 = new TransactionRequest();
            t3.setFromAccountId("ACC008");
            t3.setToAccountId("ACC006");
            t3.setAmount(amount - 1000);
            t3.setCurrency("INR");
            t3.setTransactionType("TRANSFER");
            transactionService.processTransaction(t3);

        } catch (Exception e) {
            // ignore
        }
    }

    // Structuring transaction every 3 minutes
    @Scheduled(fixedRate = 180000)
    public void simulateStructuring() {
        try {
            for (int i = 0; i < 4; i++) {
                TransactionRequest request = new TransactionRequest();
                request.setFromAccountId("ACC009");
                request.setToAccountId(NORMAL_ACCOUNTS.get(
                    random.nextInt(NORMAL_ACCOUNTS.size())));
                request.setAmount(41000 + random.nextDouble() * 8000);
                request.setCurrency("INR");
                request.setTransactionType("TRANSFER");
                transactionService.processTransaction(request);
                Thread.sleep(500);
            }
        } catch (Exception e) {
            // ignore
        }
    }
}
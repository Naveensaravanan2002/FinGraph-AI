package com.fingraph.service;

import com.fingraph.model.Account;
import com.fingraph.model.Transaction;
import com.fingraph.repository.AccountRepository;
import com.fingraph.repository.TransactionRepository;
import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class DataGeneratorService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final Driver neo4jDriver;
    private final Random random = new Random();

    public DataGeneratorService(AccountRepository accountRepository,
                                 TransactionRepository transactionRepository,
                                 Driver neo4jDriver) {
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
        this.neo4jDriver = neo4jDriver;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Order(1)
    public void generateData() {
        long count = accountRepository.countAllAccounts();
        if (count >= 50) {
            System.out.println("✅ Data already exists, skipping generation");
            return;
        }

        System.out.println("🔄 Generating synthetic AML data...");
        generateAccounts();
        generateTransactions();
        System.out.println("✅ Synthetic data generation complete!");
    }

    private void generateAccounts() {
        List<Account> accounts = new ArrayList<>();

        // Category 1: Clean personal accounts (ACC001-ACC015)
        String[] personalNames = {
            "Arjun Sharma", "Priya Patel", "Ravi Kumar", "Meena Nair",
            "Vikram Singh", "Anita Reddy", "Suresh Iyer", "Kavitha Menon",
            "Rajesh Gupta", "Sunita Verma", "Arun Krishnan", "Deepa Pillai",
            "Mohan Das", "Lakshmi Rao", "Sanjay Mehta"
        };

        for (int i = 1; i <= 15; i++) {
            Account acc = new Account();
            acc.setAccountId(String.format("ACC%03d", i));
            acc.setOwnerName(personalNames[i - 1]);
            acc.setEmail(String.format("acc%03d@gmail.com", i));
            acc.setAccountType("PERSONAL");
            acc.setBalance(50000.0 + random.nextDouble() * 500000);
            acc.setStatus("ACTIVE");
            acc.setRiskScore(0);
            acc.setRiskLevel("LOW");
            acc.setCreatedAt(LocalDateTime.now().minusDays(random.nextInt(730)));
            acc.setLastActivityAt(LocalDateTime.now().minusHours(random.nextInt(72)));
            acc.setIsMule(false);
            accounts.add(acc);
        }

        // Category 2: Clean business accounts (ACC016-ACC025)
        String[] businessNames = {
            "TechCorp Solutions", "Retail Mart Pvt Ltd", "Global Traders",
            "InfoSys Partners", "Prime Exports Ltd", "Digital Services Co",
            "Manufacturing Hub", "Logistics Plus", "Healthcare Group", "Edu Solutions"
        };

        for (int i = 16; i <= 25; i++) {
            Account acc = new Account();
            acc.setAccountId(String.format("ACC%03d", i));
            acc.setOwnerName(businessNames[i - 16]);
            acc.setEmail(String.format("business%03d@company.com", i));
            acc.setAccountType("BUSINESS");
            acc.setBalance(200000.0 + random.nextDouble() * 2000000);
            acc.setStatus("ACTIVE");
            acc.setRiskScore(0);
            acc.setRiskLevel("LOW");
            acc.setCreatedAt(LocalDateTime.now().minusDays(random.nextInt(1095)));
            acc.setLastActivityAt(LocalDateTime.now().minusHours(random.nextInt(24)));
            acc.setIsMule(false);
            accounts.add(acc);
        }

        // Category 3: Shell/Offshore suspicious accounts (ACC026-ACC035)
        String[] shellNames = {
            "Shell Corp Alpha", "Offshore Ltd X", "Phantom Ventures",
            "Shadow Trading Co", "Ghost Imports", "Blank Entity A",
            "Dummy Corp B", "Facade Holdings", "Screen Entity C", "Veil Investments"
        };

        for (int i = 26; i <= 35; i++) {
            Account acc = new Account();
            acc.setAccountId(String.format("ACC%03d", i));
            acc.setOwnerName(shellNames[i - 26]);
            acc.setEmail(String.format("shell%03d@offshore.io", i));
            acc.setAccountType("OFFSHORE");
            acc.setBalance(500000.0 + random.nextDouble() * 5000000);
            acc.setStatus("ACTIVE");
            acc.setRiskScore(0);
            acc.setRiskLevel("LOW");
            acc.setCreatedAt(LocalDateTime.now().minusDays(random.nextInt(365)));
            acc.setLastActivityAt(LocalDateTime.now().minusHours(random.nextInt(6)));
            acc.setIsMule(false);
            accounts.add(acc);
        }

        // Category 4: Mule accounts (ACC036-ACC043)
        String[] muleNames = {
            "Mule Network A", "Pass-Through B", "Relay Account C",
            "Transit Hub D", "Buffer Account E", "Conduit Entity F",
            "Channel Node G", "Pipe Account H"
        };

        for (int i = 36; i <= 43; i++) {
            Account acc = new Account();
            acc.setAccountId(String.format("ACC%03d", i));
            acc.setOwnerName(muleNames[i - 36]);
            acc.setEmail(String.format("mule%03d@temp.com", i));
            acc.setAccountType("PERSONAL");
            acc.setBalance(1000.0 + random.nextDouble() * 10000);
            acc.setStatus("ACTIVE");
            acc.setRiskScore(0);
            acc.setRiskLevel("LOW");
            acc.setCreatedAt(LocalDateTime.now().minusDays(random.nextInt(90)));
            acc.setLastActivityAt(LocalDateTime.now().minusMinutes(random.nextInt(60)));
            acc.setIsMule(true);
            accounts.add(acc);
        }

        // Category 5: Structuring/Smurfing accounts (ACC044-ACC050)
        String[] smurfNames = {
            "Smurf Account 1", "Smurf Account 2", "Smurf Account 3",
            "Structuring Node A", "Layering Entity B", "Placement Hub C",
            "Integration Point D"
        };

        for (int i = 44; i <= 50; i++) {
            Account acc = new Account();
            acc.setAccountId(String.format("ACC%03d", i));
            acc.setOwnerName(smurfNames[i - 44]);
            acc.setEmail(String.format("smurf%03d@anon.com", i));
            acc.setAccountType("PERSONAL");
            acc.setBalance(100000.0 + random.nextDouble() * 200000);
            acc.setStatus("ACTIVE");
            acc.setRiskScore(0);
            acc.setRiskLevel("LOW");
            acc.setCreatedAt(LocalDateTime.now().minusDays(random.nextInt(60)));
            acc.setLastActivityAt(LocalDateTime.now().minusMinutes(random.nextInt(30)));
            acc.setIsMule(false);
            accounts.add(acc);
        }

        accountRepository.saveAll(accounts);
        System.out.println("✅ Created 50 accounts");
    }

    private void generateTransactions() {
        try (Session session = neo4jDriver.session()) {

            // 1. Clean transactions between personal accounts (1000 transactions)
            System.out.println("🔄 Generating clean transactions...");
            for (int i = 0; i < 1000; i++) {
                int from = random.nextInt(15) + 1;
                int to = random.nextInt(15) + 1;
                if (from == to) continue;

                String fromId = String.format("ACC%03d", from);
                String toId = String.format("ACC%03d", to);
                double amount = 1000 + random.nextDouble() * 100000;
                String txId = UUID.randomUUID().toString();
                LocalDateTime timestamp = LocalDateTime.now()
                    .minusDays(random.nextInt(30))
                    .minusHours(random.nextInt(24));

                createTransferRelationship(session, fromId, toId, amount, txId, timestamp, false);
            }

            // 2. Business transactions (500 transactions)
            System.out.println("🔄 Generating business transactions...");
            for (int i = 0; i < 500; i++) {
                int from = random.nextInt(10) + 16;
                int to = random.nextInt(15) + 1;
                if (from == to) continue;

                String fromId = String.format("ACC%03d", from);
                String toId = String.format("ACC%03d", to);
                double amount = 50000 + random.nextDouble() * 500000;
                String txId = UUID.randomUUID().toString();
                LocalDateTime timestamp = LocalDateTime.now()
                    .minusDays(random.nextInt(30));

                createTransferRelationship(session, fromId, toId, amount, txId, timestamp, false);
            }

            // 3. Circular transaction networks (shell companies)
            System.out.println("🔄 Generating circular fraud patterns...");
            // Pattern: ACC026 → ACC027 → ACC028 → ACC026 (3-node cycle)
            for (int cycle = 0; cycle < 50; cycle++) {
                double amount = 40000 + random.nextDouble() * 9000;
                LocalDateTime base = LocalDateTime.now()
                    .minusDays(random.nextInt(7))
                    .minusHours(random.nextInt(12));

                createTransferRelationship(session, "ACC026", "ACC027", amount,
                    UUID.randomUUID().toString(), base, true);
                createTransferRelationship(session, "ACC027", "ACC028", amount * 0.99,
                    UUID.randomUUID().toString(), base.plusMinutes(5), true);
                createTransferRelationship(session, "ACC028", "ACC026", amount * 0.98,
                    UUID.randomUUID().toString(), base.plusMinutes(10), true);
            }

            // 4-node cycle: ACC029 → ACC030 → ACC031 → ACC032 → ACC029
            for (int cycle = 0; cycle < 30; cycle++) {
                double amount = 45000 + random.nextDouble() * 4000;
                LocalDateTime base = LocalDateTime.now()
                    .minusDays(random.nextInt(5))
                    .minusHours(random.nextInt(6));

                createTransferRelationship(session, "ACC029", "ACC030", amount,
                    UUID.randomUUID().toString(), base, true);
                createTransferRelationship(session, "ACC030", "ACC031", amount * 0.99,
                    UUID.randomUUID().toString(), base.plusMinutes(3), true);
                createTransferRelationship(session, "ACC031", "ACC032", amount * 0.98,
                    UUID.randomUUID().toString(), base.plusMinutes(6), true);
                createTransferRelationship(session, "ACC032", "ACC029", amount * 0.97,
                    UUID.randomUUID().toString(), base.plusMinutes(9), true);
            }

            // 4. Mule account transactions
            System.out.println("🔄 Generating mule patterns...");
            String[] muleIds = {"ACC036", "ACC037", "ACC038", "ACC039", "ACC040"};
            String[] shellIds = {"ACC033", "ACC034", "ACC035"};

            for (String mule : muleIds) {
                for (int i = 0; i < 40; i++) {
                    // Receive from shell
                    String shell = shellIds[random.nextInt(shellIds.length)];
                    double amount = 20000 + random.nextDouble() * 80000;
                    LocalDateTime ts = LocalDateTime.now().minusDays(random.nextInt(14));

                    createTransferRelationship(session, shell, mule, amount,
                        UUID.randomUUID().toString(), ts, true);

                    // Immediately forward to another account
                    int target = random.nextInt(15) + 1;
                    createTransferRelationship(session, mule,
                        String.format("ACC%03d", target), amount * 0.95,
                        UUID.randomUUID().toString(), ts.plusMinutes(random.nextInt(30)), true);
                }
            }

            // 5. Structuring (smurfing) patterns
            System.out.println("🔄 Generating structuring patterns...");
            String[] smurfIds = {"ACC044", "ACC045", "ACC046", "ACC047", "ACC048"};

            for (String smurf : smurfIds) {
                for (int batch = 0; batch < 20; batch++) {
                    LocalDateTime base = LocalDateTime.now()
                        .minusDays(random.nextInt(14))
                        .minusHours(random.nextInt(23));

                    // 4-5 transactions just below 50000 within 1 hour
                    int count = 4 + random.nextInt(2);
                    for (int j = 0; j < count; j++) {
                        double amount = 41000 + random.nextDouble() * 8000; // 41k-49k
                        int target = random.nextInt(15) + 1;
                        createTransferRelationship(session, smurf,
                            String.format("ACC%03d", target), amount,
                            UUID.randomUUID().toString(),
                            base.plusMinutes(j * 12), true);
                    }
                }
            }

            // 6. Rapid movement (layering)
            System.out.println("🔄 Generating rapid movement patterns...");
            for (int i = 0; i < 100; i++) {
                double amount = 100000 + random.nextDouble() * 400000;
                LocalDateTime base = LocalDateTime.now()
                    .minusDays(random.nextInt(10))
                    .minusHours(random.nextInt(20));

                // Chain: ACC033 → ACC036 → ACC044 → ACC001 within minutes
                createTransferRelationship(session, "ACC033", "ACC036", amount,
                    UUID.randomUUID().toString(), base, true);
                createTransferRelationship(session, "ACC036", "ACC044", amount * 0.99,
                    UUID.randomUUID().toString(), base.plusMinutes(2), true);
                createTransferRelationship(session, "ACC044", "ACC001", amount * 0.98,
                    UUID.randomUUID().toString(), base.plusMinutes(4), true);
            }

            System.out.println("✅ Created transactions with TRANSFER relationships");
        }
    }

    private void createTransferRelationship(Session session, String fromId, String toId,
                                             double amount, String txId,
                                             LocalDateTime timestamp, boolean flagged) {
        String query = """
            MATCH (from:Account {accountId: $fromId})
            MATCH (to:Account {accountId: $toId})
            CREATE (from)-[:TRANSFER {
                transactionId: $txId,
                amount: $amount,
                timestamp: $timestamp,
                currency: 'INR',
                flagged: $flagged,
                transactionType: 'TRANSFER'
            }]->(to)
            """;

        session.run(query, Map.of(
            "fromId", fromId,
            "toId", toId,
            "txId", txId,
            "amount", amount,
            "timestamp", timestamp.toString(),
            "flagged", flagged
        ));

        // Also save as Transaction node
        saveTransactionNode(fromId, toId, amount, txId, timestamp, flagged);
    }

    private void saveTransactionNode(String fromId, String toId, double amount,
                                      String txId, LocalDateTime timestamp, boolean flagged) {
        Transaction tx = new Transaction();
        tx.setTransactionId(txId);
        tx.setFromAccountId(fromId);
        tx.setToAccountId(toId);
        tx.setAmount(amount);
        tx.setCurrency("INR");
        tx.setTimestamp(timestamp);
        tx.setTransactionType("TRANSFER");
        tx.setStatus("COMPLETED");
        tx.setFlagged(flagged);
        tx.setRiskScore(0);
        transactionRepository.save(tx);
    }
}
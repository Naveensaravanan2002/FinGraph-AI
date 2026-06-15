package com.fingraph.service;

import com.fingraph.model.Account;
import com.fingraph.model.Alert;
import com.fingraph.repository.AccountRepository;
import com.fingraph.repository.AlertRepository;
import com.fingraph.repository.TransactionRepository;
import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;
import org.springframework.data.neo4j.core.Neo4jClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class DataGeneratorService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final AlertRepository alertRepository;
    private final TransactionService transactionService;
    private final Driver neo4jDriver;
    private final Neo4jClient neo4jClient;
    private final Random random = new Random(42); // Seeded random for deterministic generation

    public DataGeneratorService(AccountRepository accountRepository,
                                TransactionRepository transactionRepository,
                                AlertRepository alertRepository,
                                TransactionService transactionService,
                                Driver neo4jDriver,
                                Neo4jClient neo4jClient) {
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
        this.alertRepository = alertRepository;
        this.transactionService = transactionService;
        this.neo4jDriver = neo4jDriver;
        this.neo4jClient = neo4jClient;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Order(1)
    public void generateData() {
        long count = accountRepository.countAllAccounts();
        if (count >= 100) {
            System.out.println("✅ Data already exists (count=" + count + "), skipping generation");
            return;
        }

        System.out.println("🔄 Seeding deterministic controlled demo dataset...");
        resetDatabase();
        generateDemoData();
        System.out.println("✅ Seeded demo dataset successfully!");
    }

    public void resetDatabase() {
        System.out.println("🔄 Clearing existing business nodes from Neo4j...");
        try (Session session = neo4jDriver.session()) {
            session.run("MATCH (a:Account) DETACH DELETE a");
            session.run("MATCH (t:Transaction) DETACH DELETE t");
            session.run("MATCH (al:Alert) DETACH DELETE al");
            session.run("MATCH (e:EscalationAction) DETACH DELETE e");
            
            // Create constraints/indexes if they do not exist to optimize searches
            session.run("CREATE CONSTRAINT account_id_unique IF NOT EXISTS FOR (a:Account) REQUIRE a.accountId IS UNIQUE");
            session.run("CREATE CONSTRAINT transaction_id_unique IF NOT EXISTS FOR (t:Transaction) REQUIRE t.transactionId IS UNIQUE");
            session.run("CREATE CONSTRAINT alert_id_unique IF NOT EXISTS FOR (al:Alert) REQUIRE al.alertId IS UNIQUE");
        }
    }

    @Transactional("transactionManager")
    public void generateDemoData() {
        transactionService.setSeedingMode(true);

        // 1. Generate 100 Accounts in Memory
        List<Account> accounts = new ArrayList<>();
        
        // Low risk names (65 accounts)
        String[] lowRiskNames = {
            "Arjun Sharma", "Priya Patel", "Ravi Kumar", "Meena Nair", "Vikram Singh",
            "Anita Reddy", "Suresh Iyer", "Kavitha Menon", "Rajesh Gupta", "Sunita Verma",
            "Arun Krishnan", "Deepa Pillai", "Mohan Das", "Lakshmi Rao", "Sanjay Mehta",
            "Kiran Rao", "Anjali Nair", "Aditya Sen", "Shweta Goel", "Gopal Das",
            "Divya Nair", "Pranav Shah", "Neha Gupta", "Rohan Verma", "Sneha Roy",
            "Alok Mishra", "Pooja Hegde", "Rahul Dravid", "Preity Zinta", "Sachin Patil",
            "Saurav Ganguly", "VVS Laxman", "Zaheer Khan", "Harbhajan Singh", "Yuvraj Singh",
            "MS Dhoni", "Virat Kohli", "Rohit Sharma", "Komal Jha", "Nisha Patel",
            "Aman Verma", "Jasprit Bumrah", "Rishabh Pant", "Hardik Pandya", "Ravindra Jadeja",
            "Shikhar Dhawan", "Krunal Pandya", "KL Rahul", "Shreyas Iyer", "Yuzvendra Chahal",
            "Ishant Sharma", "Umesh Yadav", "Mohammed Shami", "Bhuvneshwar Kumar", "Deepak Chahar",
            "Shardul Thakur", "Prithvi Shaw", "Mayank Agarwal", "Cheteshwar Pujara", "Ajinkya Rahane",
            "Hanuma Vihari", "Wriddhiman Saha", "Ravichandran Ashwin", "Axar Patel", "Siddharth Malhotra"
        };

        // Medium risk names (20 accounts)
        String[] mediumRiskNames = {
            "Phantom Holding Co", "Shadow Trade Pvt Ltd", "Shell Corp Alpha", "Offshore Holdings LLC",
            "Ghost Imports & Exports", "Buffer Node Group", "Transit Channel Ltd", "Relay Agency",
            "Conduit Fund Group", "Facade Properties", "Veil Logistics", "Mask Trading Co",
            "Intermediate Trust", "Temporary Agency", "Buffer Fund Corp", "Pass-Through Entity",
            "Proxy Asset Management", "Direct Gateway Ltd", "Smurf Account Node A", "Smurf Account Node B"
        };

        // High risk names (15 accounts)
        String[] highRiskNames = {
            "Global Money laundering Hub", "Laundering Node 1", "Laundering Node 2", "Laundering Node 3",
            "Circular Trade Center", "Looping Master Co", "Layering Entity X", "Offshore Shell Ltd Y",
            "Dummy Corp B", "Dummy Corp A", "Dummy Corp C", "Shadow Master Z",
            "High Velocity Loop Group", "Mule Master Node", "Ultimate Layering Co"
        };

        // Create 60 Clean Accounts (ACC001 - ACC060)
        for (int i = 1; i <= 60; i++) {
            accounts.add(createAccountEntity(
                String.format("ACC%03d", i), 
                lowRiskNames[i - 1], 
                String.format("acc%03d@bank.com", i), 
                "PERSONAL", 
                25000.0 + random.nextDouble() * 150000.0,
                0, "LOW", "ACTIVE", false, null, null, null
            ));
        }

        // Create 5 Cleared Accounts (ACC061 - ACC065)
        for (int i = 61; i <= 65; i++) {
            accounts.add(createAccountEntity(
                String.format("ACC%03d", i), 
                lowRiskNames[i - 1], 
                String.format("acc%03d@bank.com", i), 
                "PERSONAL", 
                25000.0 + random.nextDouble() * 150000.0,
                0, "LOW", "ACTIVE", false, null, "Admin", LocalDateTime.now().minusHours(1)
            ));
        }

        // Create 10 Medium Risk Accounts (ACC066 - ACC075) - Structuring + Mule
        for (int i = 66; i <= 75; i++) {
            accounts.add(createAccountEntity(
                String.format("ACC%03d", i), 
                mediumRiskNames[i - 66], 
                String.format("med%03d@shadow.io", i), 
                "BUSINESS", 
                500000.0 + random.nextDouble() * 1000000.0,
                56, "MEDIUM", "UNDER_REVIEW", true, "Multiple fraud patterns detected, Mule behavior", null, null
            ));
            accounts.get(accounts.size() - 1).setDetectedPatterns("STRUCTURING,MULE");
        }

        // Create 10 Medium Risk Accounts (ACC076 - ACC085) - Structuring + Rapid Movement
        for (int i = 76; i <= 85; i++) {
            accounts.add(createAccountEntity(
                String.format("ACC%03d", i), 
                mediumRiskNames[i - 66], 
                String.format("med%03d@shadow.io", i), 
                "BUSINESS", 
                500000.0 + random.nextDouble() * 1000000.0,
                62, "MEDIUM", "UNDER_REVIEW", false, "Multiple fraud patterns detected", null, null
            ));
            accounts.get(accounts.size() - 1).setDetectedPatterns("STRUCTURING,RAPID_MOVEMENT");
        }

        // Create 15 High Risk Accounts (ACC086 - ACC100) - Cycle + Structuring
        for (int i = 86; i <= 100; i++) {
            accounts.add(createAccountEntity(
                String.format("ACC%03d", i), 
                highRiskNames[i - 86], 
                String.format("high%03d@offshore.org", i), 
                "OFFSHORE", 
                2000000.0 + random.nextDouble() * 5000000.0,
                75, "HIGH", "FLAGGED", false, "Multiple fraud patterns detected — high confidence alert", null, null
            ));
            accounts.get(accounts.size() - 1).setDetectedPatterns("CYCLE,STRUCTURING");
        }

        List<Map<String, Object>> accountMaps = new ArrayList<>();
        for (Account acc : accounts) {
            Map<String, Object> map = new HashMap<>();
            map.put("accountId", acc.getAccountId());
            map.put("ownerName", acc.getOwnerName());
            map.put("email", acc.getEmail());
            map.put("accountType", acc.getAccountType());
            map.put("balance", acc.getBalance());
            map.put("status", acc.getStatus());
            map.put("riskScore", acc.getRiskScore());
            map.put("riskLevel", acc.getRiskLevel());
            map.put("createdAt", acc.getCreatedAt());
            map.put("lastActivityAt", acc.getLastActivityAt());
            map.put("isMule", acc.getIsMule());
            map.put("flagReason", acc.getFlagReason());
            map.put("blockedBy", acc.getBlockedBy());
            map.put("approvedBy", acc.getApprovedBy());
            map.put("lastClearedAt", acc.getLastClearedAt());
            map.put("detectedPatterns", acc.getDetectedPatterns());
            accountMaps.add(map);
        }

        System.out.println("🔄 Seeding 100 Account nodes in Neo4j via batch Cypher (MERGE)...");
        neo4jClient.query(
            "UNWIND $accounts AS acc " +
            "MERGE (a:Account {accountId: acc.accountId}) " +
            "SET a.ownerName = acc.ownerName, " +
            "    a.email = acc.email, " +
            "    a.accountType = acc.accountType, " +
            "    a.balance = acc.balance, " +
            "    a.status = acc.status, " +
            "    a.riskScore = acc.riskScore, " +
            "    a.riskLevel = acc.riskLevel, " +
            "    a.createdAt = acc.createdAt, " +
            "    a.lastActivityAt = acc.lastActivityAt, " +
            "    a.isMule = acc.isMule, " +
            "    a.flagReason = acc.flagReason, " +
            "    a.blockedBy = acc.blockedBy, " +
            "    a.approvedBy = acc.approvedBy, " +
            "    a.lastClearedAt = acc.lastClearedAt, " +
            "    a.detectedPatterns = acc.detectedPatterns"
        )
        .bind(accountMaps).to("accounts")
        .run();
        System.out.println("✅ Batch saved 100 Account nodes.");

        // 2. Generate exactly 500 Transactions in Memory
        List<Map<String, Object>> txsList = new ArrayList<>();
        int patternTxCount = 0;

        // Cycles for High Risk accounts (ACC086 - ACC100) -> 15 accounts
        // We'll create 5 circular loops of 3 nodes each.
        for (int c = 0; c < 5; c++) {
            int offset = 86 + (c * 3);
            String first = String.format("ACC%03d", offset);
            String second = String.format("ACC%03d", offset + 1);
            String third = String.format("ACC%03d", offset + 2);

            txsList.add(createTxMap(first, second, 45000.0, true, 75, "CYCLE"));
            txsList.add(createTxMap(second, third, 44500.0, true, 75, "CYCLE"));
            txsList.add(createTxMap(third, first, 44000.0, true, 75, "CYCLE"));
            patternTxCount += 3;
        }

        // Structuring for High Risk accounts (ACC086 - ACC100)
        // Each account executes 3 structuring transfers (between 40k and 50k) to clean accounts
        for (int i = 86; i <= 100; i++) {
            String from = String.format("ACC%03d", i);
            txsList.add(createTxMap(from, "ACC001", 41000.0 + random.nextDouble() * 8000.0, true, 75, "STRUCTURING"));
            txsList.add(createTxMap(from, "ACC002", 41000.0 + random.nextDouble() * 8000.0, true, 75, "STRUCTURING"));
            txsList.add(createTxMap(from, "ACC003", 41000.0 + random.nextDouble() * 8000.0, true, 75, "STRUCTURING"));
            patternTxCount += 3;
        }

        // Rapid Movement for High Risk accounts (ACC086 - ACC100)
        // Each account executes a rapid chain: ACC0xx -> ACC004 -> ACC005
        for (int i = 86; i <= 100; i++) {
            String from = String.format("ACC%03d", i);
            txsList.add(createTxMap(from, "ACC004", 150000.0, true, 75, "RAPID_MOVEMENT"));
            txsList.add(createTxMap("ACC004", "ACC005", 148000.0, true, 0, null));
            patternTxCount += 2;
        }

        // Medium Risk: Structuring + Mule (ACC066 - ACC075) -> 10 accounts
        for (int i = 66; i <= 75; i++) {
            String acc = String.format("ACC%03d", i);
            
            // Structuring (3 tx)
            txsList.add(createTxMap(acc, "ACC006", 42000.0, true, 56, "STRUCTURING"));
            txsList.add(createTxMap(acc, "ACC007", 42000.0, true, 56, "STRUCTURING"));
            txsList.add(createTxMap(acc, "ACC008", 42000.0, true, 56, "STRUCTURING"));

            // Mule incoming (5 tx)
            txsList.add(createTxMap("ACC006", acc, 25000.0, true, 0, null));
            txsList.add(createTxMap("ACC007", acc, 25000.0, true, 0, null));
            txsList.add(createTxMap("ACC008", acc, 25000.0, true, 0, null));
            txsList.add(createTxMap("ACC009", acc, 25000.0, true, 0, null));
            txsList.add(createTxMap("ACC010", acc, 25000.0, true, 0, null));

            // Mule outgoing (2 additional tx)
            txsList.add(createTxMap(acc, "ACC009", 10000.0, true, 56, "MULE"));
            txsList.add(createTxMap(acc, "ACC010", 10000.0, true, 56, "MULE"));

            patternTxCount += 10;
        }

        // Medium Risk: Structuring + Rapid Movement (ACC076 - ACC085) -> 10 accounts
        for (int i = 76; i <= 85; i++) {
            String acc = String.format("ACC%03d", i);

            // Structuring (3 tx)
            txsList.add(createTxMap(acc, "ACC006", 43000.0, true, 62, "STRUCTURING"));
            txsList.add(createTxMap(acc, "ACC007", 43000.0, true, 62, "STRUCTURING"));
            txsList.add(createTxMap(acc, "ACC008", 43000.0, true, 62, "STRUCTURING"));

            // Rapid Movement (2 tx)
            txsList.add(createTxMap(acc, "ACC011", 75000.0, true, 62, "RAPID_MOVEMENT"));
            txsList.add(createTxMap("ACC011", "ACC012", 74000.0, true, 0, null));

            patternTxCount += 5;
        }

        // Cleared Accounts: Structuring + Mule (ACC061 - ACC065) -> 5 accounts
        for (int i = 61; i <= 65; i++) {
            String acc = String.format("ACC%03d", i);

            // Structuring (3 tx)
            txsList.add(createTxMap(acc, "ACC006", 42000.0, false, 0, null));
            txsList.add(createTxMap(acc, "ACC007", 42000.0, false, 0, null));
            txsList.add(createTxMap(acc, "ACC008", 42000.0, false, 0, null));

            // Mule incoming (5 tx)
            txsList.add(createTxMap("ACC006", acc, 25000.0, false, 0, null));
            txsList.add(createTxMap("ACC007", acc, 25000.0, false, 0, null));
            txsList.add(createTxMap("ACC008", acc, 25000.0, false, 0, null));
            txsList.add(createTxMap("ACC009", acc, 25000.0, false, 0, null));
            txsList.add(createTxMap("ACC010", acc, 25000.0, false, 0, null));

            // Mule outgoing (2 additional tx)
            txsList.add(createTxMap(acc, "ACC009", 10000.0, false, 0, null));
            txsList.add(createTxMap(acc, "ACC010", 10000.0, false, 0, null));

            patternTxCount += 10;
        }

        // Clean transactions to reach exactly 500
        int cleanTxNeeded = 500 - patternTxCount;
        for (int i = 0; i < cleanTxNeeded; i++) {
            // Senders from ACC013-ACC030 to isolate them from hot accounts (ACC001-ACC012)
            int fromIdx = random.nextInt(18) + 13;
            int toIdx = random.nextInt(30) + 31;
            String from = String.format("ACC%03d", fromIdx);
            String to = String.format("ACC%03d", toIdx);
            double amount = 1000.0 + random.nextDouble() * 29000.0;
            txsList.add(createTxMap(from, to, amount, false, 0, null));
        }

        System.out.println("🔄 Seeding 500 Transactions and :TRANSFER relationships in Neo4j (MERGE)...");
        neo4jClient.query(
            "UNWIND $txs AS tx " +
            "MERGE (t:Transaction {transactionId: tx.transactionId}) " +
            "SET t.fromAccountId = tx.fromAccountId, " +
            "    t.toAccountId = tx.toAccountId, " +
            "    t.amount = tx.amount, " +
            "    t.currency = tx.currency, " +
            "    t.timestamp = tx.timestamp, " +
            "    t.transactionType = tx.transactionType, " +
            "    t.status = tx.status, " +
            "    t.flagged = tx.flagged, " +
            "    t.riskScore = tx.riskScore, " +
            "    t.detectedPatterns = tx.detectedPatterns " +
            "WITH tx " +
            "MATCH (from:Account {accountId: tx.fromAccountId}) " +
            "MATCH (to:Account {accountId: tx.toAccountId}) " +
            "MERGE (from)-[r:TRANSFER {transactionId: tx.transactionId}]->(to) " +
            "SET r.amount = tx.amount, " +
            "    r.timestamp = tx.timestampStr, " +
            "    r.currency = tx.currency, " +
            "    r.flagged = tx.flagged, " +
            "    r.transactionType = 'TRANSFER'"
        )
        .bind(txsList).to("txs")
        .run();
        System.out.println("✅ Batch saved 500 Transactions and relationships.");

        // 3. Generate exactly 40 Alerts in Memory
        List<Alert> alerts = new ArrayList<>();

        // 15 Alerts for ACC086 - ACC100 (High Risk)
        for (int i = 86; i <= 100; i++) {
            String accId = String.format("ACC%03d", i);
            Alert alert = new Alert();
            alert.setAlertId(UUID.randomUUID().toString());
            alert.setAccountId(accId);
            alert.setAlertType("HIGH_RISK");
            alert.setMessage("Suspicious activity detected on account " + accId);
            alert.setRiskScore(75);
            alert.setRiskLevel("HIGH");
            alert.setDetectedPatterns("CYCLE,STRUCTURING");
            alert.setStatus("OPEN");
            alert.setCreatedAt(LocalDateTime.now().minusMinutes(30).plusSeconds(i));
            alert.setTimeToDetectMs(120L);
            alerts.add(alert);
        }

        // 10 Alerts for ACC066 - ACC075 (Medium Risk - Structuring + Mule)
        for (int i = 66; i <= 75; i++) {
            String accId = String.format("ACC%03d", i);
            Alert alert = new Alert();
            alert.setAlertId(UUID.randomUUID().toString());
            alert.setAccountId(accId);
            alert.setAlertType("MEDIUM_RISK");
            alert.setMessage("Suspicious activity detected on account " + accId);
            alert.setRiskScore(56);
            alert.setRiskLevel("MEDIUM");
            alert.setDetectedPatterns("STRUCTURING,MULE");
            alert.setStatus("OPEN");
            alert.setCreatedAt(LocalDateTime.now().minusMinutes(20).plusSeconds(i));
            alert.setTimeToDetectMs(85L);
            alerts.add(alert);
        }

        // 10 Alerts for ACC076 - ACC085 (Medium Risk - Structuring + Rapid Movement)
        for (int i = 76; i <= 85; i++) {
            String accId = String.format("ACC%03d", i);
            Alert alert = new Alert();
            alert.setAlertId(UUID.randomUUID().toString());
            alert.setAccountId(accId);
            alert.setAlertType("MEDIUM_RISK");
            alert.setMessage("Suspicious activity detected on account " + accId);
            alert.setRiskScore(62);
            alert.setRiskLevel("MEDIUM");
            alert.setDetectedPatterns("STRUCTURING,RAPID_MOVEMENT");
            alert.setStatus("OPEN");
            alert.setCreatedAt(LocalDateTime.now().minusMinutes(15).plusSeconds(i));
            alert.setTimeToDetectMs(95L);
            alerts.add(alert);
        }

        // 5 resolved Alerts for ACC061 - ACC065 (Low Risk Cleared)
        for (int i = 61; i <= 65; i++) {
            String accId = String.format("ACC%03d", i);
            Alert alert = new Alert();
            alert.setAlertId(UUID.randomUUID().toString());
            alert.setAccountId(accId);
            alert.setAlertType("MEDIUM_RISK");
            alert.setMessage("Suspicious activity detected on account " + accId);
            alert.setRiskScore(56);
            alert.setRiskLevel("MEDIUM");
            alert.setDetectedPatterns("STRUCTURING,MULE");
            alert.setStatus("RESOLVED");
            alert.setResolvedAt(LocalDateTime.now().minusMinutes(5).plusSeconds(i));
            alert.setResolvedBy("Admin");
            alert.setResolution("CLEARED");
            alert.setCreatedAt(LocalDateTime.now().minusHours(1).plusSeconds(i));
            alert.setTimeToDetectMs(75L);
            alerts.add(alert);
        }

        List<Map<String, Object>> alertMaps = new ArrayList<>();
        for (Alert alert : alerts) {
            Map<String, Object> map = new HashMap<>();
            map.put("alertId", alert.getAlertId());
            map.put("accountId", alert.getAccountId());
            map.put("alertType", alert.getAlertType());
            map.put("message", alert.getMessage());
            map.put("riskScore", alert.getRiskScore());
            map.put("riskLevel", alert.getRiskLevel());
            map.put("detectedPatterns", alert.getDetectedPatterns());
            map.put("status", alert.getStatus());
            map.put("createdAt", alert.getCreatedAt());
            map.put("resolvedAt", alert.getResolvedAt());
            map.put("resolvedBy", alert.getResolvedBy());
            map.put("resolution", alert.getResolution());
            map.put("timeToDetectMs", alert.getTimeToDetectMs());
            alertMaps.add(map);
        }

        System.out.println("🔄 Seeding 40 Alert nodes in Neo4j via batch Cypher (MERGE)...");
        neo4jClient.query(
            "UNWIND $alerts AS alert " +
            "MERGE (al:Alert {alertId: alert.alertId}) " +
            "SET al.accountId = alert.accountId, " +
            "    al.alertType = alert.alertType, " +
            "    al.message = alert.message, " +
            "    al.riskScore = alert.riskScore, " +
            "    al.riskLevel = alert.riskLevel, " +
            "    al.detectedPatterns = alert.detectedPatterns, " +
            "    al.status = alert.status, " +
            "    al.createdAt = alert.createdAt, " +
            "    al.resolvedAt = alert.resolvedAt, " +
            "    al.resolvedBy = alert.resolvedBy, " +
            "    al.resolution = alert.resolution, " +
            "    al.timeToDetectMs = alert.timeToDetectMs"
        )
        .bind(alertMaps).to("alerts")
        .run();
        System.out.println("✅ Batch saved 40 Alert nodes.");

        transactionService.setSeedingMode(false);
    }

    private Map<String, Object> createTxMap(String from, String to, double amount, boolean flagged, int riskScore, String patterns) {
        Map<String, Object> map = new HashMap<>();
        map.put("transactionId", UUID.randomUUID().toString());
        map.put("fromAccountId", from);
        map.put("toAccountId", to);
        map.put("amount", amount);
        map.put("currency", "INR");
        LocalDateTime ts = LocalDateTime.now().minusDays(random.nextInt(10));
        map.put("timestamp", ts);
        map.put("timestampStr", ts.toString());
        map.put("transactionType", "TRANSFER");
        map.put("status", "COMPLETED");
        map.put("flagged", flagged);
        map.put("riskScore", riskScore);
        map.put("detectedPatterns", patterns);
        return map;
    }

    private Account createAccountEntity(String id, String owner, String email, String type, double balance,
                                        int riskScore, String riskLevel, String status, boolean isMule, 
                                        String flagReason, String approvedBy, LocalDateTime lastClearedAt) {
        Account acc = new Account();
        acc.setAccountId(id);
        acc.setOwnerName(owner);
        acc.setEmail(email);
        acc.setAccountType(type);
        acc.setBalance(balance);
        acc.setStatus(status);
        acc.setRiskScore(riskScore);
        acc.setRiskLevel(riskLevel);
        acc.setCreatedAt(LocalDateTime.now().minusDays(random.nextInt(365) + 30));
        acc.setLastActivityAt(LocalDateTime.now());
        acc.setIsMule(isMule);
        acc.setFlagReason(flagReason);
        acc.setApprovedBy(approvedBy);
        acc.setLastClearedAt(lastClearedAt);
        return acc;
    }
}
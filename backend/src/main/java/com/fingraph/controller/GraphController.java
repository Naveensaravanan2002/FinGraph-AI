package com.fingraph.controller;

import com.fingraph.repository.AccountRepository;
import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.neo4j.driver.Result;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/graph")
@CrossOrigin(origins = "*")
public class GraphController {

    private final AccountRepository accountRepository;
    private final Driver neo4jDriver;

    public GraphController(AccountRepository accountRepository, Driver neo4jDriver) {
        this.accountRepository = accountRepository;
        this.neo4jDriver = neo4jDriver;
    }

    @GetMapping("/data")
    public ResponseEntity<Map<String, Object>> getGraphData() {
        List<Map<String, Object>> nodes = new ArrayList<>();
        List<Map<String, Object>> edges = new ArrayList<>();

        try (Session session = neo4jDriver.session()) {
            // Get all accounts as nodes
            Result accountResult = session.run(
                "MATCH (a:Account) RETURN a.accountId as id, a.ownerName as name, " +
                "a.riskLevel as riskLevel, a.riskScore as riskScore, " +
                "a.status as status, a.accountType as accountType"
            );

            while (accountResult.hasNext()) {
                var record = accountResult.next();
                Map<String, Object> node = new HashMap<>();
                node.put("id", record.get("id").asString());
                node.put("name", record.get("name").asString("Unknown"));
                node.put("riskLevel", record.get("riskLevel").asString("LOW"));
                node.put("riskScore", record.get("riskScore").asInt(0));
                node.put("status", record.get("status").asString("ACTIVE"));
                node.put("accountType", record.get("accountType").asString("PERSONAL"));
                nodes.add(node);
            }

            // Get TRANSFER relationships as edges (limit to 500 for performance)
            Result edgeResult = session.run(
                "MATCH (a:Account)-[t:TRANSFER]->(b:Account) " +
                "RETURN a.accountId as from, b.accountId as to, " +
                "t.amount as amount, t.transactionId as txId, " +
                "t.flagged as flagged, t.timestamp as timestamp " +
                "LIMIT 500"
            );

            while (edgeResult.hasNext()) {
                var record = edgeResult.next();
                Map<String, Object> edge = new HashMap<>();
                edge.put("from", record.get("from").asString());
                edge.put("to", record.get("to").asString());
                edge.put("amount", record.get("amount").asDouble(0));
                edge.put("txId", record.get("txId").asString(""));
                edge.put("flagged", record.get("flagged").asBoolean(false));
                edge.put("timestamp", record.get("timestamp").asString(""));
                edges.add(edge);
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("nodes", nodes);
        result.put("edges", edges);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/account/{accountId}")
    public ResponseEntity<Map<String, Object>> getAccountGraph(
            @PathVariable String accountId) {
        List<Map<String, Object>> nodes = new ArrayList<>();
        List<Map<String, Object>> edges = new ArrayList<>();

        try (Session session = neo4jDriver.session()) {
            Result result = session.run(
                "MATCH (a:Account {accountId: $accountId})-[t:TRANSFER*1..3]-(b:Account) " +
                "RETURN DISTINCT b.accountId as id, b.ownerName as name, " +
                "b.riskLevel as riskLevel, b.riskScore as riskScore, b.status as status",
                Map.of("accountId", accountId)
            );

            // Add center node
            Map<String, Object> center = new HashMap<>();
            center.put("id", accountId);
            center.put("isCenter", true);
            nodes.add(center);

            Set<String> addedNodes = new HashSet<>();
            addedNodes.add(accountId);

            while (result.hasNext()) {
                var record = result.next();
                String nodeId = record.get("id").asString();
                if (!addedNodes.contains(nodeId)) {
                    Map<String, Object> node = new HashMap<>();
                    node.put("id", nodeId);
                    node.put("name", record.get("name").asString("Unknown"));
                    node.put("riskLevel", record.get("riskLevel").asString("LOW"));
                    node.put("riskScore", record.get("riskScore").asInt(0));
                    node.put("status", record.get("status").asString("ACTIVE"));
                    nodes.add(node);
                    addedNodes.add(nodeId);
                }
            }

            // Get edges
            Result edgeResult = session.run(
                "MATCH (a:Account {accountId: $accountId})-[t:TRANSFER]->(b:Account) " +
                "RETURN b.accountId as to, t.amount as amount, " +
                "t.flagged as flagged, t.transactionId as txId, t.timestamp as timestamp " +
                "LIMIT 50",
                Map.of("accountId", accountId)
            );

            while (edgeResult.hasNext()) {
                var record = edgeResult.next();
                Map<String, Object> edge = new HashMap<>();
                edge.put("from", accountId);
                edge.put("to", record.get("to").asString());
                edge.put("amount", record.get("amount").asDouble(0));
                edge.put("flagged", record.get("flagged").asBoolean(false));
                edge.put("txId", record.get("txId").asString(""));
                edge.put("timestamp", record.get("timestamp").asString(""));
                edges.add(edge);
            }

            // Incoming edges
            Result incomingResult = session.run(
                "MATCH (b:Account)-[t:TRANSFER]->(a:Account {accountId: $accountId}) " +
                "RETURN b.accountId as from, t.amount as amount, " +
                "t.flagged as flagged, t.transactionId as txId, t.timestamp as timestamp " +
                "LIMIT 50",
                Map.of("accountId", accountId)
            );

            while (incomingResult.hasNext()) {
                var record = incomingResult.next();
                Map<String, Object> edge = new HashMap<>();
                edge.put("from", record.get("from").asString());
                edge.put("to", accountId);
                edge.put("amount", record.get("amount").asDouble(0));
                edge.put("flagged", record.get("flagged").asBoolean(false));
                edge.put("txId", record.get("txId").asString(""));
                edge.put("timestamp", record.get("timestamp").asString(""));
                edges.add(edge);
            }
        }

        Map<String, Object> graphData = new HashMap<>();
        graphData.put("nodes", nodes);
        graphData.put("edges", edges);
        return ResponseEntity.ok(graphData);
    }
}
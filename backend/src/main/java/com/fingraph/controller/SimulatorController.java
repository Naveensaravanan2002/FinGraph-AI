package com.fingraph.controller;

import com.fingraph.service.DataGeneratorService;
import com.fingraph.simulator.TransactionSimulator;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/simulator")
@CrossOrigin(origins = "*")
public class SimulatorController {

    private final TransactionSimulator transactionSimulator;
    private final DataGeneratorService dataGeneratorService;

    public SimulatorController(TransactionSimulator transactionSimulator,
                               DataGeneratorService dataGeneratorService) {
        this.transactionSimulator = transactionSimulator;
        this.dataGeneratorService = dataGeneratorService;
    }

    @PostMapping("/reset")
    public ResponseEntity<?> resetDataset() {
        try {
            dataGeneratorService.resetDatabase();
            dataGeneratorService.generateDemoData();
            return ResponseEntity.ok(Map.of("message", "Demo dataset reset successfully"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

    @PostMapping("/normal")
    public ResponseEntity<?> triggerNormal() {
        try {
            transactionSimulator.generateNormalTransaction();
            return ResponseEntity.ok(Map.of("message", "Generated normal transaction"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

    @PostMapping("/cycle")
    public ResponseEntity<?> triggerCycle() {
        try {
            transactionSimulator.generateCircularPattern();
            return ResponseEntity.ok(Map.of("message", "Generated circular pattern"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

    @PostMapping("/mule")
    public ResponseEntity<?> triggerMule() {
        try {
            transactionSimulator.generateMulePattern();
            return ResponseEntity.ok(Map.of("message", "Generated mule pattern"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

    @PostMapping("/structuring")
    public ResponseEntity<?> triggerStructuring() {
        try {
            transactionSimulator.generateStructuringPattern();
            return ResponseEntity.ok(Map.of("message", "Generated structuring pattern"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

    @PostMapping("/rapid")
    public ResponseEntity<?> triggerRapid() {
        try {
            transactionSimulator.generateRapidMovementPattern();
            return ResponseEntity.ok(Map.of("message", "Generated rapid movement pattern"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }
}

package com.fingraph.controller;

import com.fingraph.model.Alert;
import com.fingraph.service.AlertService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alerts")
@CrossOrigin(origins = "*")
public class AlertController {

    private final AlertService alertService;

    public AlertController(AlertService alertService) {
        this.alertService = alertService;
    }

    @GetMapping
    public ResponseEntity<List<Alert>> getAllOpenAlerts() {
        return ResponseEntity.ok(alertService.getAllOpenAlerts());
    }

    @GetMapping("/high-risk")
    public ResponseEntity<List<Alert>> getHighRiskAlerts() {
        return ResponseEntity.ok(alertService.getHighRiskAlerts());
    }

    @GetMapping("/account/{accountId}")
    public ResponseEntity<List<Alert>> getAlertsByAccount(
            @PathVariable String accountId) {
        return ResponseEntity.ok(alertService.getAlertsByAccount(accountId));
    }

    @GetMapping("/recent")
    public ResponseEntity<List<Alert>> getRecentAlerts() {
        return ResponseEntity.ok(alertService.getRecentAlerts());
    }

    @PutMapping("/{alertId}/status")
    public ResponseEntity<Alert> updateAlertStatus(
            @PathVariable String alertId,
            @RequestParam String status,
            @RequestParam String resolvedBy) {
        return ResponseEntity.ok(
            alertService.updateAlertStatus(alertId, status, resolvedBy));
    }
}
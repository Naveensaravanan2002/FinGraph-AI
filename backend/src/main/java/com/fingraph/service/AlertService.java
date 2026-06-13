package com.fingraph.service;

import com.fingraph.model.Alert;
import com.fingraph.repository.AlertRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AlertService {

    private final AlertRepository alertRepository;

    public AlertService(AlertRepository alertRepository) {
        this.alertRepository = alertRepository;
    }

    public List<Alert> getAllOpenAlerts() {
        return alertRepository.findOpenAlerts();
    }

    public List<Alert> getHighRiskAlerts() {
        return alertRepository.findHighRiskOpenAlerts();
    }

    public List<Alert> getAlertsByAccount(String accountId) {
        return alertRepository.findByAccountId(accountId);
    }

    public Alert updateAlertStatus(String alertId, String status, String resolvedBy) {
        Alert alert = alertRepository.findByAlertId(alertId)
            .orElseThrow(() -> new RuntimeException("Alert not found"));
        alert.setStatus(status);
        alert.setResolvedBy(resolvedBy);
        alert.setResolvedAt(LocalDateTime.now());
        return alertRepository.save(alert);
    }

    public List<Alert> getRecentAlerts() {
        return alertRepository.findAlertsAfter(
            LocalDateTime.now().minusHours(24));
    }
}
package com.fingraph.service;

import com.fingraph.dto.AdminActionRequest;
import com.fingraph.dto.EscalationRequest;
import com.fingraph.model.Alert;
import com.fingraph.model.EscalationAction;
import com.fingraph.repository.AlertRepository;
import com.fingraph.repository.EscalationRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class EscalationService {

    private final EscalationRepository escalationRepository;
    private final AlertRepository alertRepository;
    private final AccountService accountService;

    public EscalationService(EscalationRepository escalationRepository,
                              AlertRepository alertRepository,
                              AccountService accountService) {
        this.escalationRepository = escalationRepository;
        this.alertRepository = alertRepository;
        this.accountService = accountService;
    }

    public EscalationAction createEscalation(EscalationRequest request,
                                              String analystUsername) {
        EscalationAction action = new EscalationAction();
        action.setActionId(UUID.randomUUID().toString());
        action.setAccountId(request.getAccountId());
        action.setAlertId(request.getAlertId());
        action.setRecommendedBy(analystUsername);
        action.setRecommendation(request.getRecommendation());
        action.setAnalystNote(request.getAnalystNote());
        action.setStatus("PENDING_ADMIN");
        action.setCreatedAt(LocalDateTime.now());

        // Update alert status
        alertRepository.findByAlertId(request.getAlertId()).ifPresent(alert -> {
            alert.setStatus("ESCALATED");
            alertRepository.save(alert);
        });

        return escalationRepository.save(action);
    }

    public EscalationAction processAdminAction(AdminActionRequest request,
                                                String adminUsername) {
        EscalationAction action = escalationRepository
            .findByActionId(request.getActionId())
            .orElseThrow(() -> new RuntimeException("Action not found"));

        if (adminUsername != null && adminUsername.equals(action.getRecommendedBy())) {
            throw new IllegalArgumentException("Maker-Checker violation: You cannot approve or reject your own recommendation.");
        }

        action.setStatus(request.getDecision().equals("APPROVED") ?
            "APPROVED" : "REJECTED");
        action.setReviewedBy(adminUsername);
        action.setAdminNote(request.getAdminNote());
        action.setReviewedAt(LocalDateTime.now());

        // Execute the action
        if ("APPROVED".equals(request.getDecision())) {
            if ("BLOCK".equals(action.getRecommendation())) {
                accountService.blockAccount(action.getAccountId(), adminUsername);
            } else {
                accountService.clearAccount(action.getAccountId(), adminUsername);
            }

            // Update alert
            alertRepository.findByAlertId(action.getAlertId()).ifPresent(alert -> {
                alert.setStatus("RESOLVED");
                alert.setResolution("BLOCK".equals(action.getRecommendation()) ?
                    "BLOCKED" : "CLEARED");
                alert.setResolvedBy(adminUsername);
                alert.setResolvedAt(LocalDateTime.now());
                alertRepository.save(alert);
            });
        } else {
            // Rejected — revert alert status to UNDER_REVIEW, keep account FLAGGED (do not clear)
            alertRepository.findByAlertId(action.getAlertId()).ifPresent(alert -> {
                alert.setStatus("UNDER_REVIEW");
                alertRepository.save(alert);
            });
        }

        return escalationRepository.save(action);
    }

    public List<EscalationAction> getPendingAdminActions() {
        return escalationRepository.findPendingAdminActions();
    }

    public List<EscalationAction> getAnalystActions(String username) {
        return escalationRepository.findByAnalyst(username);
    }
}
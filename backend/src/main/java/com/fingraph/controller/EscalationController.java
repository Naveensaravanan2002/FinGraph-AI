package com.fingraph.controller;

import com.fingraph.dto.AdminActionRequest;
import com.fingraph.dto.EscalationRequest;
import com.fingraph.model.EscalationAction;
import com.fingraph.service.EscalationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/escalations")
@CrossOrigin(origins = "*")
public class EscalationController {

    private final EscalationService escalationService;

    public EscalationController(EscalationService escalationService) {
        this.escalationService = escalationService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ANALYST')")
    public ResponseEntity<EscalationAction> createEscalation(
            @Valid @RequestBody EscalationRequest request,
            Authentication auth) {
        return ResponseEntity.ok(
            escalationService.createEscalation(request, auth.getName()));
    }

    @PostMapping("/admin/action")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> processAdminAction(
            @Valid @RequestBody AdminActionRequest request,
            Authentication auth) {
        try {
            return ResponseEntity.ok(
                escalationService.processAdminAction(request, auth.getName()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<EscalationAction>> getPendingActions() {
        return ResponseEntity.ok(escalationService.getPendingAdminActions());
    }

    @GetMapping("/my-actions")
    @PreAuthorize("hasAnyRole('ANALYST', 'ADMIN')")
    public ResponseEntity<List<EscalationAction>> getMyActions(
            Authentication auth) {
        return ResponseEntity.ok(
            escalationService.getAnalystActions(auth.getName()));
    }
}
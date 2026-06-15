package com.fingraph.controller;

import com.fingraph.dto.AuthResponse;
import com.fingraph.dto.MetricsResponse;
import com.fingraph.dto.RegisterRequest;
import com.fingraph.model.Account;
import com.fingraph.model.User;
import com.fingraph.repository.UserRepository;
import com.fingraph.service.AccountService;
import com.fingraph.service.AuthService;
import com.fingraph.service.MetricsService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final MetricsService metricsService;
    private final AccountService accountService;
    private final UserRepository userRepository;
    private final AuthService authService;

    public AdminController(MetricsService metricsService,
                           AccountService accountService,
                           UserRepository userRepository,
                           AuthService authService) {
        this.metricsService = metricsService;
        this.accountService = accountService;
        this.userRepository = userRepository;
        this.authService = authService;
    }

    @PostMapping("/create-analyst")
    public ResponseEntity<?> createAnalyst(@Valid @RequestBody RegisterRequest request) {
        try {
            AuthResponse response = authService.createAnalyst(request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/metrics")
    public ResponseEntity<MetricsResponse> getMetrics() {
        return ResponseEntity.ok(metricsService.getMetrics());
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @GetMapping("/accounts/blocked")
    public ResponseEntity<List<Account>> getBlockedAccounts() {
        return ResponseEntity.ok(accountService.getAccountsByStatus("BLOCKED"));
    }

    @GetMapping("/accounts/flagged")
    public ResponseEntity<List<Account>> getFlaggedAccounts() {
        return ResponseEntity.ok(accountService.getAccountsByStatus("FLAGGED"));
    }

    @PutMapping("/users/{username}/deactivate")
    public ResponseEntity<String> deactivateUser(
            @PathVariable String username,
            org.springframework.security.core.Authentication auth) {
        com.fingraph.model.User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found"));
        if ("ADMIN".equals(user.getRole())) {
            throw new IllegalArgumentException("Cannot deactivate an Admin account.");
        }
        if (auth.getName().equals(username)) {
            throw new IllegalArgumentException("Cannot deactivate your own account.");
        }
        user.setIsActive(false);
        userRepository.save(user);
        return ResponseEntity.ok("User deactivated");
    }

    @PutMapping("/users/{username}/activate")
    public ResponseEntity<String> activateUser(
            @PathVariable String username,
            org.springframework.security.core.Authentication auth) {
        com.fingraph.model.User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found"));
        if ("ADMIN".equals(user.getRole())) {
            throw new IllegalArgumentException("Cannot activate/modify an Admin account.");
        }
        user.setIsActive(true);
        userRepository.save(user);
        return ResponseEntity.ok("User activated");
    }

    @DeleteMapping("/users/{username}")
    public ResponseEntity<String> deleteUser(
            @PathVariable String username,
            org.springframework.security.core.Authentication auth) {
        com.fingraph.model.User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found"));
        if ("ADMIN".equals(user.getRole())) {
            throw new IllegalArgumentException("Cannot delete an Admin account.");
        }
        if (auth.getName().equals(username)) {
            throw new IllegalArgumentException("Cannot delete your own account.");
        }
        userRepository.delete(user);
        return ResponseEntity.ok("User deleted");
    }

    @PutMapping("/accounts/{accountId}/block")
    public ResponseEntity<?> emergencyBlockAccount(
            @PathVariable String accountId,
            @RequestParam(required = false) String reason,
            org.springframework.security.core.Authentication auth) {
        return ResponseEntity.ok(
            accountService.directBlockAccount(accountId, auth.getName(), reason));
    }

    @PutMapping("/accounts/{accountId}/clear")
    public ResponseEntity<?> emergencyClearAccount(
            @PathVariable String accountId,
            @RequestParam(required = false) String reason,
            org.springframework.security.core.Authentication auth) {
        return ResponseEntity.ok(
            accountService.directClearAccount(accountId, auth.getName(), reason));
    }

    @PutMapping("/accounts/{accountId}/unblock")
    public ResponseEntity<?> emergencyUnblockAccount(
            @PathVariable String accountId,
            @RequestParam(required = false) String reason,
            org.springframework.security.core.Authentication auth) {
        return ResponseEntity.ok(
            accountService.directUnblockAccount(accountId, auth.getName(), reason));
    }

    @ExceptionHandler(value = {IllegalArgumentException.class, RuntimeException.class})
    public ResponseEntity<?> handleException(Exception e) {
        return ResponseEntity.badRequest().body(java.util.Map.of("message", e.getMessage()));
    }
}
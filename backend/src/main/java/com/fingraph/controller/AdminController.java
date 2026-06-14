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
    public ResponseEntity<String> deactivateUser(@PathVariable String username) {
        userRepository.findByUsername(username).ifPresent(user -> {
            user.setIsActive(false);
            userRepository.save(user);
        });
        return ResponseEntity.ok("User deactivated");
    }

    @PutMapping("/users/{username}/activate")
    public ResponseEntity<String> activateUser(@PathVariable String username) {
        userRepository.findByUsername(username).ifPresent(user -> {
            user.setIsActive(true);
            userRepository.save(user);
        });
        return ResponseEntity.ok("User activated");
    }
}
package com.fingraph.controller;

import com.fingraph.dto.AuthResponse;
import com.fingraph.dto.LoginRequest;
import com.fingraph.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @ExceptionHandler(value = {org.springframework.security.core.AuthenticationException.class})
    public ResponseEntity<?> handleAuthException(org.springframework.security.core.AuthenticationException e) {
        return ResponseEntity.status(org.springframework.http.HttpStatus.UNAUTHORIZED)
            .body(java.util.Map.of("message", "Invalid username or password"));
    }

    @ExceptionHandler(value = {RuntimeException.class})
    public ResponseEntity<?> handleRuntimeException(RuntimeException e) {
        return ResponseEntity.badRequest().body(java.util.Map.of("message", e.getMessage()));
    }
}
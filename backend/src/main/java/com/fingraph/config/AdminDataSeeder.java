package com.fingraph.config;

import com.fingraph.model.User;
import com.fingraph.repository.UserRepository;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class AdminDataSeeder {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminDataSeeder(UserRepository userRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void seedAdmin() {

        User admin = userRepository
                .findByUsername("Admin")
                .orElse(new User());

        admin.setUsername("Admin");
        admin.setEmail("admin@fingraph.ai");
        admin.setPassword(passwordEncoder.encode("Admin@123"));
        admin.setFullName("System Administrator");
        admin.setRole("ADMIN");
        admin.setIsActive(true);

        if (admin.getCreatedAt() == null) {
            admin.setCreatedAt(LocalDateTime.now());
        }

        userRepository.save(admin);

        System.out.println("✅ Admin account synchronized.");
        System.out.println("Username: Admin");
        System.out.println("Password: Admin@123");
    }
}
package com.fingraph.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.core.schema.Property;
import org.springframework.data.neo4j.core.schema.GeneratedValue;

import java.time.LocalDateTime;

@Node
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue
    private Long id;

    @Property
    private String username;

    @Property
    private String email;

    @Property
    private String password;

    @Property
    private String role; // ANALYST, ADMIN

    @Property
    private String fullName;

    @Property
    private Boolean isActive;

    @Property
    private LocalDateTime createdAt;

    @Property
    private LocalDateTime lastLoginAt;
}
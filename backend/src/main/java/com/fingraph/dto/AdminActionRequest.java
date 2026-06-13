package com.fingraph.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;

@Data
public class AdminActionRequest {
    @NotBlank
    private String actionId;
    @NotBlank
    private String decision; // APPROVED or REJECTED
    private String adminNote;
}
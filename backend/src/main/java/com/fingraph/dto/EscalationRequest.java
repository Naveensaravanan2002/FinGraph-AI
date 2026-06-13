package com.fingraph.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;

@Data
public class EscalationRequest {
    @NotBlank
    private String accountId;
    @NotBlank
    private String alertId;
    @NotBlank
    private String recommendation; // BLOCK or CLEAR
    private String analystNote;
}
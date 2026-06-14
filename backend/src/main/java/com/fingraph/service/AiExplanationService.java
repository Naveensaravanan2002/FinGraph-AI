package com.fingraph.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;

import java.util.*;

@Service
public class AiExplanationService {

    @Value("${azure.openai.endpoint:NOT_CONFIGURED}")
    private String endpoint;

    @Value("${azure.openai.key:NOT_CONFIGURED}")
    private String apiKey;

    @Value("${azure.openai.deployment:gpt-35-turbo}")
    private String deployment;

    private final RestTemplate restTemplate = new RestTemplate();

    public String generateExplanation(String accountId, int riskScore,
                                       String riskLevel, List<String> patterns,
                                       List<String> reasons) {
        if ("NOT_CONFIGURED".equals(endpoint)) {
            return generateLocalExplanation(accountId, riskScore, riskLevel, patterns, reasons);
        }

        try {
            String url = endpoint + "/openai/deployments/" + deployment +
                "/chat/completions?api-version=2024-02-01";

            String prompt = buildPrompt(accountId, riskScore, riskLevel, patterns, reasons);

            Map<String, Object> body = new HashMap<>();
            body.put("messages", List.of(
                Map.of("role", "system", "content",
                    "You are an expert AML (Anti-Money Laundering) analyst. Provide clear, concise risk explanations in 2-3 sentences."),
                Map.of("role", "user", "content", prompt)
            ));
            body.put("max_tokens", 200);
            body.put("temperature", 0.3);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("api-key", apiKey);

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(url, request, Map.class);

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                List<Map<String, Object>> choices =
                    (List<Map<String, Object>>) response.getBody().get("choices");
                if (choices != null && !choices.isEmpty()) {
                    Map<String, Object> message =
                        (Map<String, Object>) choices.get(0).get("message");
                    return (String) message.get("content");
                }
            }
        } catch (Exception e) {
            System.err.println("Azure OpenAI error: " + e.getMessage());
        }

        return generateLocalExplanation(accountId, riskScore, riskLevel, patterns, reasons);
    }

    private String buildPrompt(String accountId, int riskScore, String riskLevel,
                                List<String> patterns, List<String> reasons) {
        return String.format(
            "Account %s has a risk score of %d (%s risk). " +
            "Detected patterns: %s. " +
            "Reasons: %s. " +
            "Provide a professional AML analyst explanation of why this account is suspicious " +
            "and what financial crime it may indicate.",
            accountId, riskScore, riskLevel,
            String.join(", ", patterns),
            String.join(". ", reasons)
        );
    }

    private String generateLocalExplanation(String accountId, int riskScore,
                                             String riskLevel, List<String> patterns,
                                             List<String> reasons) {
        if (patterns == null || patterns.isEmpty()) {
            return String.format(
                "Account %s currently shows a %s risk profile with a score of %d. " +
                "No specific fraud patterns have been detected at this time. " +
                "Continue monitoring for unusual transaction behavior.",
                accountId, riskLevel, riskScore
            );
        }

        StringBuilder sb = new StringBuilder();
        sb.append(String.format("Account %s has been flagged with a %s risk score of %d/100. ",
            accountId, riskLevel, riskScore));

        if (patterns.contains("CYCLE")) {
            sb.append("The account is involved in circular transaction loops, a classic money laundering layering technique. ");
        }
        if (patterns.contains("STRUCTURING")) {
            sb.append("Multiple transactions just below the ₹50,000 reporting threshold have been detected, indicating structuring (smurfing) behavior. ");
        }
        if (patterns.contains("RAPID_MOVEMENT")) {
            sb.append("Funds are moving rapidly through multiple accounts within minutes, consistent with layering activity. ");
        }
        if (patterns.contains("MULE")) {
            sb.append("The account shows mule behavior — receiving funds and immediately forwarding them with no legitimate economic activity. ");
        }

        sb.append(String.format("Immediate review is recommended. Risk assessment confidence: %s.",
            riskScore >= 70 ? "HIGH" : "MODERATE"));

        return sb.toString();
    }
}
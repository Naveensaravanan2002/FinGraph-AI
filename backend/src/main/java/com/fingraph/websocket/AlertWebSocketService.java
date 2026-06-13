package com.fingraph.websocket;

import com.fingraph.dto.AlertResponse;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class AlertWebSocketService {

    private final SimpMessagingTemplate messagingTemplate;

    public AlertWebSocketService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void sendAlert(AlertResponse alert) {
        messagingTemplate.convertAndSend("/topic/alerts", alert);
    }

    public void sendHighRiskAlert(AlertResponse alert) {
        messagingTemplate.convertAndSend("/topic/high-risk", alert);
    }

    public void sendMetricsUpdate(Object metrics) {
        messagingTemplate.convertAndSend("/topic/metrics", metrics);
    }
}
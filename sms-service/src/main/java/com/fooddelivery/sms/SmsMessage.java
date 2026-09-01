package com.fooddelivery.sms;

import jakarta.persistence.*;

@Entity
@Table(name = "sms_messages")
public class SmsMessage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String recipient;
    private String message;
    private String status;

    protected SmsMessage() {
    }

    public SmsMessage(String r, String m) {
        recipient = r;
        message = m;
        status = "SIMULATED";
    }

    public Long getId() {
        return id;
    }

    public String getRecipient() {
        return recipient;
    }

    public String getMessage() {
        return message;
    }

    public String getStatus() {
        return status;
    }
}

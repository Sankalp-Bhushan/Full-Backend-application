package com.fooddelivery.auth.service;

import com.fooddelivery.auth.security.ApiException;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailDeliveryService {
    private final ObjectProvider<JavaMailSender> mailSender;
    private final String from;
    private final String frontendUrl;

    public EmailDeliveryService(ObjectProvider<JavaMailSender> mailSender,
                                @Value("${app.mail.from:no-reply@fooddelivery.local}") String from,
                                @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.mailSender = mailSender;
        this.from = from;
        this.frontendUrl = frontendUrl;
    }

    public void sendPasswordReset(String recipient, String rawToken) {
        JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null) throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "EMAIL_NOT_CONFIGURED", "Email delivery is not configured");
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(recipient);
        message.setSubject("Reset your Food Delivery password");
        message.setText("Open this link to reset your password: " + frontendUrl + "/reset-password?token=" + rawToken);
        try {
            sender.send(message);
        } catch (MailException exception) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "EMAIL_DELIVERY_FAILED", "Unable to send reset email. Check SMTP configuration.");
        }
    }
}

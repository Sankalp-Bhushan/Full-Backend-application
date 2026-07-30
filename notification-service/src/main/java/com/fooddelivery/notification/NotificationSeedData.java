package com.fooddelivery.notification;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
class NotificationSeedData {
    @Bean
    CommandLineRunner seedNotifications(NotificationRepository notifications) {
        return args -> {
            if (notifications.count() == 0) {
                notifications.save(new Notification(1L, "Your sample order has been placed."));
            }
        };
    }
}

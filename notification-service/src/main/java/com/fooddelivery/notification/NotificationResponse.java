package com.fooddelivery.notification;

public record NotificationResponse(Long id, Long userId, String message, boolean read) {
}

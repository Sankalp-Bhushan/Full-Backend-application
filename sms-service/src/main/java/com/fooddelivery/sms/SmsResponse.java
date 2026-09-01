package com.fooddelivery.sms;

public record SmsResponse(Long id, String to, String message, String status) {
}

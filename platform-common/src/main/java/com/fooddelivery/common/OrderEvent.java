package com.fooddelivery.common;

public record OrderEvent(String type, String orderId, String userId, String status, String message) {
}

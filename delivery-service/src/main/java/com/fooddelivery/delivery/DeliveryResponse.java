package com.fooddelivery.delivery;

public record DeliveryResponse(Long id, Long orderId, Long riderId, DeliveryStatus status) {
}

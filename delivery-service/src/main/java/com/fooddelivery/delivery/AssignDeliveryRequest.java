package com.fooddelivery.delivery;

import jakarta.validation.constraints.NotNull;

public record AssignDeliveryRequest(@NotNull Long orderId, @NotNull Long riderId) {
}

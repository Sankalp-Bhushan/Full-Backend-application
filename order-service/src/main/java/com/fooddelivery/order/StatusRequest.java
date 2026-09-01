package com.fooddelivery.order;

import jakarta.validation.constraints.NotNull;

public record StatusRequest(@NotNull OrderStatus status) {
}

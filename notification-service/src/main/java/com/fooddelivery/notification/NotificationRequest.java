package com.fooddelivery.notification;

import jakarta.validation.constraints.*;

public record NotificationRequest(@NotNull Long userId, @NotBlank String message) {
}

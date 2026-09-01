package com.fooddelivery.sms;

import jakarta.validation.constraints.NotBlank;

public record SmsRequest(@NotBlank String to, @NotBlank String message) {
}

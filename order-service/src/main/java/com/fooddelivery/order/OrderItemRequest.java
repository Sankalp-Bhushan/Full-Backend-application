package com.fooddelivery.order;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record OrderItemRequest(@NotNull Long menuItemId, @NotBlank String name, @Min(1) int quantity,
                               @NotNull @DecimalMin("0.01") BigDecimal unitPrice) {
}

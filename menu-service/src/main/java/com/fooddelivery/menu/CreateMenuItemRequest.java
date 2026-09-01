package com.fooddelivery.menu;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record CreateMenuItemRequest(@NotNull Long restaurantId, @NotBlank String name, String description,
                                    @NotNull @DecimalMin(value = "0.01") BigDecimal price) {
}

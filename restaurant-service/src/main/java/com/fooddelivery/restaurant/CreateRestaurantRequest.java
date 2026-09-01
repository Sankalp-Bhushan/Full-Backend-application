package com.fooddelivery.restaurant;

import jakarta.validation.constraints.NotBlank;

public record CreateRestaurantRequest(@NotBlank String name, @NotBlank String address, @NotBlank String cuisine) {
}

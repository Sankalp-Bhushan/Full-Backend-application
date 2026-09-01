package com.fooddelivery.restaurant;

public record RestaurantResponse(Long id, String name, String address, String cuisine, boolean active) {
}

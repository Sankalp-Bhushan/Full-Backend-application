package com.fooddelivery.user;

public record UserResponse(Long id, String name, String email, String role, String phone) {
}

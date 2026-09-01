package com.fooddelivery.auth.api;

public record RegisteredUserResponse(Long userId, String email, String role) {
}

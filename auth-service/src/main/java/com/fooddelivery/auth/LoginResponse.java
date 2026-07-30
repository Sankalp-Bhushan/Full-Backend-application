package com.fooddelivery.auth;

public record LoginResponse(String accessToken, String tokenType, String role) {
}

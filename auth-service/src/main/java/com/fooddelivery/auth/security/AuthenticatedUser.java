package com.fooddelivery.auth.security;

import com.fooddelivery.auth.entities.Role;

public record AuthenticatedUser(Long userId, String email, Role role) {
}

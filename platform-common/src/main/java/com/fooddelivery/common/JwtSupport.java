package com.fooddelivery.common;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.util.*;

public final class JwtSupport {
    private static final SecretKey KEY = Keys.hmacShaKeyFor("food-delivery-local-development-jwt-secret-key-2026".getBytes(StandardCharsets.UTF_8));

    private JwtSupport() {
    }

    public static String issue(String email, String role) {
        return Jwts.builder().subject(email).claim("role", role).issuedAt(new Date()).expiration(Date.from(Instant.now().plus(Duration.ofHours(8)))).signWith(KEY).compact();
    }

    public static Claims parse(String token) {
        return Jwts.parser().verifyWith(KEY).build().parseSignedClaims(token).getPayload();
    }
}

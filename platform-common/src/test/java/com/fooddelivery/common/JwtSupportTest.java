package com.fooddelivery.common;

import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class JwtSupportTest {

    @Test
    void issuesTokenWithSubjectAndRole() {
        String token = JwtSupport.issue("customer@example.com", "CUSTOMER");

        var claims = JwtSupport.parse(token);

        assertEquals("customer@example.com", claims.getSubject());
        assertEquals("CUSTOMER", claims.get("role", String.class));
    }

    @Test
    void rejectsMalformedTokens() {
        assertThrows(JwtException.class, () -> JwtSupport.parse("not-a-jwt"));
    }
}

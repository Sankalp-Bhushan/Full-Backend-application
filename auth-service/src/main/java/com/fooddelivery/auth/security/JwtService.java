package com.fooddelivery.auth.security;

import com.fooddelivery.auth.config.JwtProperties;
import com.fooddelivery.auth.entities.UserAccount;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;

@Service
public class JwtService {
    private final JwtProperties properties;
    private final SecretKey key;

    public JwtService(JwtProperties properties) {
        this.properties = properties;
        this.key = Keys.hmacShaKeyFor(Base64.getDecoder().decode(properties.secret()));
    }

    public String issueAccessToken(UserAccount user) {
        Instant now = Instant.now();
        return Jwts.builder().issuer(properties.issuer()).subject(user.getId().toString()).claim("email", user.getEmail()).claim("role", user.getRole().name()).claim("authorities", new String[]{"ROLE_" + user.getRole().name()}).issuedAt(Date.from(now)).expiration(Date.from(now.plus(properties.accessTokenTtl()))).signWith(key).compact();
    }

    public Claims parse(String token) {
        return Jwts.parser().verifyWith(key).requireIssuer(properties.issuer()).build().parseSignedClaims(token).getPayload();
    }

    public long accessExpiresInSeconds() {
        return properties.accessTokenTtl().toSeconds();
    }

    public java.time.Duration refreshTokenTtl() {
        return properties.refreshTokenTtl();
    }
}

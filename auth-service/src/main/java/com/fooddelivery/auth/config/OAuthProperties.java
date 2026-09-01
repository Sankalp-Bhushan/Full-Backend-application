package com.fooddelivery.auth.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.oauth2")
public record OAuthProperties(String successRedirect, boolean cookieSecure) {
}

package com.fooddelivery.auth;

import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import com.fooddelivery.auth.config.JwtProperties;
import com.fooddelivery.auth.config.OAuthProperties;

@SpringBootApplication
@EnableConfigurationProperties({JwtProperties.class, OAuthProperties.class})
public class AuthApplication {
    public static void main(String[] a) {
        SpringApplication.run(AuthApplication.class, a);
    }
}

package com.fooddelivery.auth;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
class AuthSeedData {

    @Bean
    CommandLineRunner seedAuthUsers(UserRepository users, PasswordEncoder encoder) {
        return args -> {
            seed(users, encoder, "customer@example.com", "CUSTOMER");
            seed(users, encoder, "admin@example.com", "ADMIN");
            seed(users, encoder, "rider@example.com", "RIDER");
        };
    }

    private void seed(UserRepository users, PasswordEncoder encoder, String email, String role) {
        if (!users.existsByEmail(email)) {
            users.save(new UserAccount(email, encoder.encode("password123"), role));
        }
    }
}

package com.fooddelivery.auth.config;

import com.fooddelivery.auth.entities.*;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@Profile("local")
class AuthSeedData {

    @Bean
    CommandLineRunner seedAuthUsers(UserRepository users, PasswordEncoder encoder) {
        return args -> {
            seed(users, encoder, "customer@example.com", Role.CUSTOMER);
            seed(users, encoder, "admin@example.com", Role.ADMIN);
            seed(users, encoder, "rider@example.com", Role.RIDER);
        };
    }

    private void seed(UserRepository users, PasswordEncoder encoder, String email, Role role) {
        if (!users.existsByEmail(email)) {
            users.save(new UserAccount(email, encoder.encode("password123"), role));
        }
    }
}

package com.fooddelivery.user;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
class UserSeedData {
    @Bean
    CommandLineRunner seedUsers(UserRepository r) {
        return a -> {
            if (r.count() == 0) {
                r.save(new AppUser("Demo Customer", "customer@example.com", "CUSTOMER", "+919999999999"));
                r.save(new AppUser("Demo Rider", "rider@example.com", "RIDER", "+918888888888"));
                r.save(new AppUser("Demo Admin", "admin@example.com", "ADMIN", "+917777777777"));
            }
        };
    }
}

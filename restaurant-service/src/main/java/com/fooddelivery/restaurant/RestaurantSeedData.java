package com.fooddelivery.restaurant;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
class RestaurantSeedData {
    @Bean
    CommandLineRunner seedRestaurants(RestaurantRepository restaurants) {
        return args -> {
            if (restaurants.count() == 0) {
                restaurants.save(new Restaurant("Spice House", "MG Road", "Indian"));
                restaurants.save(new Restaurant("Pasta Corner", "Indiranagar", "Italian"));
            }
        };
    }
}

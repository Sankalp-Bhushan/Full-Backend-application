package com.fooddelivery.menu;

import java.math.BigDecimal;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
class MenuSeedData {
    @Bean
    CommandLineRunner seedMenu(MenuItemRepository menuItems) {
        return args -> {
            if (menuItems.count() == 0) {
                menuItems.save(new MenuItem(1L, "Paneer Tikka", "Smoky grilled paneer", new BigDecimal("249.00")));
                menuItems.save(new MenuItem(1L, "Butter Naan", "Fresh tandoor bread", new BigDecimal("49.00")));
            }
        };
    }
}

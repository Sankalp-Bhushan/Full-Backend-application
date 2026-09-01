package com.fooddelivery.order;

import java.math.BigDecimal;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
class OrderSeedData {
    @Bean
    CommandLineRunner seedOrders(OrderRepository orders) {
        return args -> {
            if (orders.count() == 0) {
                FoodOrder order = new FoodOrder(1L, 1L);
                order.add(new OrderItem(1L, "Paneer Tikka", 1, new BigDecimal("249.00")));
                orders.save(order);
            }
        };
    }
}

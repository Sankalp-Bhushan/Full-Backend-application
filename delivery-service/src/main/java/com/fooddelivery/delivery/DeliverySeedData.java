package com.fooddelivery.delivery;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.*;

@Configuration
class DeliverySeedData {
    @Bean
    CommandLineRunner seedDeliveries(DeliveryRepository r) {
        return a -> {
            if (r.count() == 0) r.save(new Delivery(1L, 2L));
        };
    }
}

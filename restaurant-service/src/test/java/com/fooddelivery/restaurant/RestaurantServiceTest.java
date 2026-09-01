package com.fooddelivery.restaurant;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class RestaurantServiceTest {
    private final RestaurantRepository repository = mock(RestaurantRepository.class);
    private final RestaurantService service = new RestaurantService(repository);

    @Test
    void createsRestaurant() {
        Restaurant saved = new Restaurant("Spice House", "MG Road", "Indian");
        when(repository.save(any(Restaurant.class))).thenReturn(saved);
        RestaurantResponse response = service.create(new CreateRestaurantRequest("Spice House", "MG Road", "Indian"));
        assertEquals("Spice House", response.name());
        assertTrue(response.active());
        verify(repository).save(any(Restaurant.class));
    }

    @Test
    void rejectsMissingRestaurant() {
        when(repository.findById(42L)).thenReturn(java.util.Optional.empty());
        assertThrows(IllegalArgumentException.class, () -> service.findById(42L));
    }
}

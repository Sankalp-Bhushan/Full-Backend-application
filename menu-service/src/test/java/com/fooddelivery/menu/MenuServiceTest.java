package com.fooddelivery.menu;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class MenuServiceTest {
    private final MenuItemRepository repository = mock(MenuItemRepository.class);
    private final MenuService service = new MenuService(repository);

    @Test
    void createsAvailableMenuItem() {
        MenuItem saved = new MenuItem(7L, "Paneer Tikka", "Smoky", new BigDecimal("249.00"));
        when(repository.save(any(MenuItem.class))).thenReturn(saved);
        MenuItemResponse result = service.create(new CreateMenuItemRequest(7L, "Paneer Tikka", "Smoky", new BigDecimal("249.00")));
        assertEquals(7L, result.restaurantId());
        assertTrue(result.available());
    }
}

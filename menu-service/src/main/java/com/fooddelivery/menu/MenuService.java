package com.fooddelivery.menu;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MenuService {
    private final MenuItemRepository repository;

    public MenuService(MenuItemRepository repository) {
        this.repository = repository;
    }

    public List<MenuItemResponse> findByRestaurantId(Long restaurantId) {
        return repository.findByRestaurantIdAndAvailableTrue(restaurantId).stream().map(this::map).toList();
    }

    public MenuItemResponse create(CreateMenuItemRequest request) {
        return map(repository.save(new MenuItem(request.restaurantId(), request.name(), request.description(), request.price())));
    }

    private MenuItemResponse map(MenuItem item) {
        return new MenuItemResponse(item.getId(), item.getRestaurantId(), item.getName(), item.getDescription(), item.getPrice(), item.isAvailable());
    }
}

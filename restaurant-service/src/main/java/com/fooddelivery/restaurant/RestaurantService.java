package com.fooddelivery.restaurant;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RestaurantService {
    private final RestaurantRepository repository;

    public RestaurantService(RestaurantRepository repository) {
        this.repository = repository;
    }

    public List<RestaurantResponse> findAll() {
        return repository.findAll().stream().map(this::map).toList();
    }

    public RestaurantResponse findById(Long id) {
        return map(repository.findById(id).orElseThrow(() -> new IllegalArgumentException("Restaurant not found")));
    }

    public RestaurantResponse create(CreateRestaurantRequest request) {
        return map(repository.save(new Restaurant(request.name(), request.address(), request.cuisine())));
    }

    private RestaurantResponse map(Restaurant r) {
        return new RestaurantResponse(r.getId(), r.getName(), r.getAddress(), r.getCuisine(), r.isActive());
    }
}

package com.fooddelivery.order;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class OrderService {
    private final OrderRepository repo;

    public OrderService(OrderRepository repo) {
        this.repo = repo;
    }

    @Transactional
    public OrderResponse create(CreateOrderRequest r) {
        FoodOrder o = new FoodOrder(r.userId(), r.restaurantId());
        r.items().forEach(i -> o.add(new OrderItem(i.menuItemId(), i.name(), i.quantity(), i.unitPrice())));
        return map(repo.save(o));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> list() {
        return repo.findAll().stream().map(this::map).toList();
    }

    @Transactional
    public OrderResponse updateStatus(Long id, OrderStatus status) {
        FoodOrder o = repo.findById(id).orElseThrow(() -> new IllegalArgumentException("Order not found"));
        o.setStatus(status);
        return map(repo.save(o));
    }

    private OrderResponse map(FoodOrder o) {
        return new OrderResponse(o.getId(), o.getUserId(), o.getRestaurantId(), o.getStatus(), o.getTotal(), o.getItems().stream().map(i -> new OrderItemRequest(i.getMenuItemId(), i.getName(), i.getQuantity(), i.getUnitPrice())).toList());
    }
}

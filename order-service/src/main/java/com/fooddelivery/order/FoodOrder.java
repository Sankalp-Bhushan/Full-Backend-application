package com.fooddelivery.order;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.util.*;

@Entity
@Table(name = "food_orders")
public class FoodOrder {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long userId;
    private Long restaurantId;
    @Enumerated(EnumType.STRING)
    private OrderStatus status;
    private BigDecimal total;
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    protected FoodOrder() {
    }

    public FoodOrder(Long u, Long r) {
        userId = u;
        restaurantId = r;
        status = OrderStatus.PLACED;
        total = BigDecimal.ZERO;
    }

    public void add(OrderItem i) {
        i.setOrder(this);
        items.add(i);
        total = total.add(i.lineTotal());
    }

    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public Long getRestaurantId() {
        return restaurantId;
    }

    public OrderStatus getStatus() {
        return status;
    }

    public BigDecimal getTotal() {
        return total;
    }

    public List<OrderItem> getItems() {
        return items;
    }

    public void setStatus(OrderStatus s) {
        status = s;
    }
}

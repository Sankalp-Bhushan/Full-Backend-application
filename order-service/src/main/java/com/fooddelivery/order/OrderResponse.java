package com.fooddelivery.order;

import java.math.BigDecimal;
import java.util.List;

public record OrderResponse(Long id, Long userId, Long restaurantId, OrderStatus status, BigDecimal total,
                            List<OrderItemRequest> items) {
}

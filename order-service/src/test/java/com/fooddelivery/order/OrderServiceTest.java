package com.fooddelivery.order;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class OrderServiceTest {
    private final OrderRepository repo = mock(OrderRepository.class);
    private final OrderService service = new OrderService(repo);

    @Test
    void createsPlacedOrderWithTotal() {
        FoodOrder o = new FoodOrder(1L, 1L);
        o.add(new OrderItem(1L, "Paneer", 2, new BigDecimal("100.00")));
        when(repo.save(any())).thenReturn(o);
        OrderResponse result = service.create(new CreateOrderRequest(1L, 1L, List.of(new OrderItemRequest(1L, "Paneer", 2, new BigDecimal("100.00")))));
        assertEquals(OrderStatus.PLACED, result.status());
        assertEquals(new BigDecimal("200.00"), result.total());
    }
}

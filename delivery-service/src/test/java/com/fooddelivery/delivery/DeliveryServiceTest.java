package com.fooddelivery.delivery;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class DeliveryServiceTest {
    private final DeliveryRepository r = mock(DeliveryRepository.class);
    private final DeliveryService s = new DeliveryService(r);

    @Test
    void assignsDelivery() {
        Delivery d = new Delivery(1L, 2L);
        when(r.save(any())).thenReturn(d);
        assertEquals(DeliveryStatus.ASSIGNED, s.assign(new AssignDeliveryRequest(1L, 2L)).status());
    }
}

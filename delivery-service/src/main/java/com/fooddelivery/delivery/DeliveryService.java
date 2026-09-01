package com.fooddelivery.delivery;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DeliveryService {
    private final DeliveryRepository repo;

    public DeliveryService(DeliveryRepository repo) {
        this.repo = repo;
    }

    public DeliveryResponse assign(AssignDeliveryRequest r) {
        return map(repo.save(new Delivery(r.orderId(), r.riderId())));
    }

    public DeliveryResponse status(Long id, DeliveryStatus status) {
        Delivery d = repo.findById(id).orElseThrow(() -> new IllegalArgumentException("Delivery not found"));
        d.setStatus(status);
        return map(repo.save(d));
    }

    public List<DeliveryResponse> list() {
        return repo.findAll().stream().map(this::map).toList();
    }

    private DeliveryResponse map(Delivery d) {
        return new DeliveryResponse(d.getId(), d.getOrderId(), d.getRiderId(), d.getStatus());
    }
}

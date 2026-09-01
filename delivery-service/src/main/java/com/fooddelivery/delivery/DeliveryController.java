package com.fooddelivery.delivery;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/deliveries")
public class DeliveryController {
    private final DeliveryService service;

    public DeliveryController(DeliveryService service) {
        this.service = service;
    }

    @PostMapping("/assign")
    @ResponseStatus(HttpStatus.CREATED)
    public DeliveryResponse assign(@Valid @RequestBody AssignDeliveryRequest r) {
        return service.assign(r);
    }

    @PatchMapping("/{id}/status")
    public DeliveryResponse status(@PathVariable Long id, @Valid @RequestBody DeliveryStatusRequest r) {
        return service.status(id, r.status());
    }

    @GetMapping
    public List<DeliveryResponse> list() {
        return service.list();
    }
}

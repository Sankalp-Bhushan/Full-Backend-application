package com.fooddelivery.notification;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public NotificationResponse send(@Valid @RequestBody NotificationRequest r) {
        return service.send(r);
    }

    @GetMapping
    public List<NotificationResponse> list() {
        return service.list();
    }

    @PatchMapping("/{id}/read")
    public NotificationResponse read(@PathVariable Long id) {
        return service.markRead(id);
    }
}

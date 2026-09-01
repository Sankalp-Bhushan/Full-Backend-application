package com.fooddelivery.notification;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {
    private final NotificationRepository r;

    public NotificationService(NotificationRepository r) {
        this.r = r;
    }

    public NotificationResponse send(NotificationRequest n) {
        return map(r.save(new Notification(n.userId(), n.message())));
    }

    public List<NotificationResponse> list() {
        return r.findAll().stream().map(this::map).toList();
    }

    public NotificationResponse markRead(Long id) {
        Notification n = r.findById(id).orElseThrow(() -> new IllegalArgumentException("Notification not found"));
        n.markRead();
        return map(r.save(n));
    }

    private NotificationResponse map(Notification n) {
        return new NotificationResponse(n.getId(), n.getUserId(), n.getMessage(), n.isRead());
    }
}

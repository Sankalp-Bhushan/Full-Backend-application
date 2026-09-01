package com.fooddelivery.notification;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.Test;

class NotificationServiceTest {
    @Test
    void marksExistingNotificationRead() {
        NotificationRepository repository = mock(NotificationRepository.class);
        Notification notification = new Notification(1L, "Order placed");
        when(repository.findById(1L)).thenReturn(Optional.of(notification));
        when(repository.save(notification)).thenReturn(notification);

        assertTrue(new NotificationService(repository).markRead(1L).read());
    }
}

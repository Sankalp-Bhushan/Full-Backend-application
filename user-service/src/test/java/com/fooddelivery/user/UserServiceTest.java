package com.fooddelivery.user;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class UserServiceTest {
    private final UserRepository repo = mock(UserRepository.class);
    private final UserService service = new UserService(repo);

    @Test
    void updatesExistingUser() {
        AppUser u = new AppUser("Old", "customer@example.com", "CUSTOMER", "1");
        when(repo.findById(1L)).thenReturn(java.util.Optional.of(u));
        when(repo.save(u)).thenReturn(u);
        UserResponse result = service.save(1L, new UserRequest("New", "2"));
        assertEquals("New", result.name());
        assertEquals("2", result.phone());
    }
}

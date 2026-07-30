package com.fooddelivery.auth;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class AuthServiceTest {

    private final UserRepository userRepository = mock(UserRepository.class);
    private final AuthService authService = new AuthService(userRepository, new BCryptPasswordEncoder());

    @Test
    void registersCustomerAndIssuesJwtOnLogin() {
        when(userRepository.existsByEmail("customer@example.com")).thenReturn(false);
        when(userRepository.findByEmail("customer@example.com")).thenReturn(java.util.Optional.of(
                new UserAccount("customer@example.com", new BCryptPasswordEncoder().encode("password123"), "CUSTOMER")));
        RegisteredUserResponse registered = authService.register(
                new RegisterRequest("Customer@Example.com", "password123"));

        LoginResponse login = authService.login(new LoginRequest("customer@example.com", "password123"));

        assertEquals("customer@example.com", registered.email());
        assertEquals("CUSTOMER", registered.role());
        assertEquals("Bearer", login.tokenType());
        assertEquals("CUSTOMER", login.role());
        assertFalse(login.accessToken().isBlank());
    }

    @Test
    void rejectsDuplicateRegistrationAndIncorrectPassword() {
        when(userRepository.existsByEmail("customer@example.com")).thenReturn(true);
        assertThrows(IllegalArgumentException.class,
                () -> authService.register(new RegisterRequest("customer@example.com", "password123")));
        when(userRepository.findByEmail("customer@example.com")).thenReturn(java.util.Optional.empty());
        assertThrows(IllegalArgumentException.class,
                () -> authService.login(new LoginRequest("customer@example.com", "wrong-password")));
    }
}

package com.fooddelivery.auth;

import com.fooddelivery.auth.api.*;
import com.fooddelivery.auth.config.JwtProperties;
import com.fooddelivery.auth.entities.*;
import com.fooddelivery.auth.security.*;
import com.fooddelivery.auth.service.AuthService;
import com.fooddelivery.auth.service.EmailDeliveryService;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.any;

import java.time.Duration;
import java.util.Optional;

class AuthServiceTest {

    private final UserRepository userRepository = mock(UserRepository.class);
    private final AuthenticationIdentityRepository identities = mock(AuthenticationIdentityRepository.class);
    private final RefreshTokenRepository refreshTokens = mock(RefreshTokenRepository.class);
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
    private final JwtService jwt = new JwtService(new JwtProperties("Zm9vZC1kZWxpdmVyeS1sb2NhbC1kZXZlbG9wbWVudC1qd3Qtc2VjcmV0LWtleS0yMDI2", "test", Duration.ofMinutes(15), Duration.ofDays(1)));
    private final PasswordResetTokenRepository passwordResetTokens = mock(PasswordResetTokenRepository.class);
    private final EmailDeliveryService emailDeliveryService = mock(EmailDeliveryService.class);
    private final AuthService authService = new AuthService(userRepository, encoder, identities, refreshTokens, jwt, passwordResetTokens, emailDeliveryService);

    @Test
    void registersCustomerAndIssuesJwtOnLogin() {
        when(userRepository.existsByEmail("customer@example.com")).thenReturn(false);
        when(userRepository.save(any(UserAccount.class))).thenAnswer(invocation -> invocation.getArgument(0));
        UserAccount account = new UserAccount("customer@example.com", encoder.encode("password123"), Role.CUSTOMER);
        setId(account, 42L);
        when(userRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(account));
        RegisteredUserResponse registered = authService.register(new RegisterRequest("Customer@Example.com", "password123"));

        LoginResponse login = authService.login(new LoginRequest("customer@example.com", "password123"));

        assertEquals("customer@example.com", registered.email());
        assertEquals("CUSTOMER", registered.role());
        assertEquals("Bearer", login.tokenType());
        assertEquals("CUSTOMER", login.role());
        assertFalse(login.accessToken().isBlank());
        assertEquals("42", jwt.parse(login.accessToken()).getSubject());
    }

    @Test
    void rejectsDuplicateRegistrationAndIncorrectPassword() {
        when(userRepository.existsByEmail("customer@example.com")).thenReturn(true);
        assertThrows(ApiException.class, () -> authService.register(new RegisterRequest("customer@example.com", "password123")));
        when(userRepository.findByEmail("customer@example.com")).thenReturn(Optional.empty());
        assertThrows(ApiException.class, () -> authService.login(new LoginRequest("customer@example.com", "wrong-password")));
    }

    @Test
    void mapsGoogleSubjectToExistingIdentity() {
        UserAccount account = new UserAccount("customer@example.com", null, Role.CUSTOMER);
        setId(account, 7L);
        when(identities.findByProviderAndProviderSubject(AuthenticationProvider.GOOGLE, "google-sub"))
                .thenReturn(Optional.of(new AuthenticationIdentity(account, AuthenticationProvider.GOOGLE, "google-sub")));
        assertEquals(7L, authService.loginGoogle("google-sub", "ignored@example.com", true).userId());
    }

    @Test
    void rejectsDisabledLocalAccount() {
        UserAccount account = new UserAccount("disabled@example.com", encoder.encode("password123"), Role.CUSTOMER);
        account.setEnabled(false);
        when(userRepository.findByEmail("disabled@example.com")).thenReturn(Optional.of(account));
        ApiException exception = assertThrows(ApiException.class, () -> authService.login(new LoginRequest("disabled@example.com", "password123")));
        assertEquals("ACCOUNT_DISABLED", exception.code());
    }

    private static void setId(UserAccount account, Long id) {
        try {
            var field = UserAccount.class.getDeclaredField("id");
            field.setAccessible(true);
            field.set(account, id);
        } catch (ReflectiveOperationException exception) {
            throw new AssertionError(exception);
        }
    }
}

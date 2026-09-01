package com.fooddelivery.auth.service;

import com.fooddelivery.auth.api.*;
import com.fooddelivery.auth.entities.*;
import com.fooddelivery.auth.security.*;

import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
public class AuthService {
    private static final String CUSTOMER = "CUSTOMER";
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationIdentityRepository identityRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final JwtService jwtService;
    private final PasswordResetTokenRepository passwordResetTokens;
    private final EmailDeliveryService emailDeliveryService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, AuthenticationIdentityRepository identityRepository, RefreshTokenRepository refreshTokenRepository, JwtService jwtService, PasswordResetTokenRepository passwordResetTokens, EmailDeliveryService emailDeliveryService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.identityRepository = identityRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.jwtService = jwtService;
        this.passwordResetTokens = passwordResetTokens;
        this.emailDeliveryService = emailDeliveryService;
    }

    @Transactional
    public RegisteredUserResponse register(RegisterRequest request) {
        String email = normalize(request.email());
        if (userRepository.existsByEmail(email)) {
            throw new ApiException(org.springframework.http.HttpStatus.CONFLICT, "DUPLICATE_EMAIL", "A user with this email already exists");
        }
        UserAccount user = userRepository.save(new UserAccount(email, passwordEncoder.encode(request.password()), Role.CUSTOMER));
        identityRepository.save(new AuthenticationIdentity(user, AuthenticationProvider.LOCAL, email));
        return new RegisteredUserResponse(user.getId(), email, Role.CUSTOMER.name());
    }

    public LoginResponse login(LoginRequest request) {
        UserAccount account = userRepository.findByEmail(normalize(request.email())).orElse(null);
        if (account == null || account.getPasswordHash() == null || !passwordEncoder.matches(request.password(), account.getPasswordHash())) {
            throw new ApiException(org.springframework.http.HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid email or password");
        }
        if (!account.isEnabled())
            throw new ApiException(org.springframework.http.HttpStatus.FORBIDDEN, "ACCOUNT_DISABLED", "Account is disabled");
        return tokensFor(account);
    }

    @Transactional
    public LoginResponse refresh(RefreshRequest request) {
        RefreshToken token = refreshTokenRepository.findByTokenHash(hash(request.refreshToken())).filter(RefreshToken::isUsable).orElseThrow(() -> new ApiException(org.springframework.http.HttpStatus.UNAUTHORIZED, "INVALID_REFRESH_TOKEN", "Invalid refresh token"));
        token.revoke();
        if (!token.getUser().isEnabled())
            throw new ApiException(org.springframework.http.HttpStatus.FORBIDDEN, "ACCOUNT_DISABLED", "Account is disabled");
        return tokensFor(token.getUser());
    }

    @Transactional
    public void logout(LogoutRequest request) {
        refreshTokenRepository.findByTokenHash(hash(request.refreshToken())).ifPresent(RefreshToken::revoke);
    }

    @Transactional
    public LoginResponse loginGoogle(String subject, String email, boolean emailVerified) {
        if (!emailVerified || email == null || email.isBlank())
            throw new ApiException(org.springframework.http.HttpStatus.UNAUTHORIZED, "OAUTH2_EMAIL_NOT_VERIFIED", "Google must provide a verified email address");
        UserAccount user = identityRepository.findByProviderAndProviderSubject(AuthenticationProvider.GOOGLE, subject).map(AuthenticationIdentity::getUser).orElseGet(() -> {
            String normalized = normalize(email);
            UserAccount account = userRepository.findByEmail(normalized).orElseGet(() -> userRepository.save(new UserAccount(normalized, null, Role.CUSTOMER)));
            identityRepository.save(new AuthenticationIdentity(account, AuthenticationProvider.GOOGLE, subject));
            return account;
        });
        if (!user.isEnabled())
            throw new ApiException(org.springframework.http.HttpStatus.FORBIDDEN, "ACCOUNT_DISABLED", "Account is disabled");
        return tokensFor(user);
    }

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        UserAccount user = userRepository.findById(userId).orElseThrow(() -> new ApiException(org.springframework.http.HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Authentication required"));
        if (user.getPasswordHash() == null || !passwordEncoder.matches(request.currentPassword(), user.getPasswordHash()))
            throw new ApiException(org.springframework.http.HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Current password is incorrect");
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
    }

    @Transactional(readOnly = true)
    public AuthenticatedUser currentUser(Long userId) {
        UserAccount user = userRepository.findById(userId)
                .filter(UserAccount::isEnabled)
                .orElseThrow(() -> new ApiException(org.springframework.http.HttpStatus.UNAUTHORIZED,
                        "INVALID_SESSION", "Your session is no longer valid"));
        return new AuthenticatedUser(user.getId(), user.getEmail(), user.getRole());
    }

    @Transactional
    public String requestPasswordReset(PasswordResetRequest request) {
        UserAccount user = userRepository.findByEmail(normalize(request.email())).orElseThrow(() -> new ApiException(org.springframework.http.HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User doesn't exist"));
        if (!user.isEnabled() || user.getPasswordHash() == null) throw new ApiException(org.springframework.http.HttpStatus.BAD_REQUEST, "PASSWORD_RESET_UNAVAILABLE", "Password reset is unavailable for this account");
        String raw = java.util.UUID.randomUUID() + "." + java.util.UUID.randomUUID();
        passwordResetTokens.save(new PasswordResetToken(user, hash(raw), java.time.Instant.now().plus(java.time.Duration.ofMinutes(30))));
        emailDeliveryService.sendPasswordReset(user.getEmail(), raw);
        return null;
    }

    @Transactional
    public void confirmPasswordReset(PasswordResetConfirmRequest request) {
        PasswordResetToken token = passwordResetTokens.findByTokenHash(hash(request.token())).filter(PasswordResetToken::isUsable).orElseThrow(() -> new ApiException(org.springframework.http.HttpStatus.BAD_REQUEST, "INVALID_RESET_TOKEN", "Reset token is invalid or expired"));
        token.getUser().setPasswordHash(passwordEncoder.encode(request.newPassword()));
        token.use();
    }

    private LoginResponse tokensFor(UserAccount account) {
        String refresh = java.util.UUID.randomUUID() + "." + java.util.UUID.randomUUID();
        refreshTokenRepository.save(new RefreshToken(account, hash(refresh), java.time.Instant.now().plus(jwtServicePropertiesTtl())));
        return new LoginResponse(jwtService.issueAccessToken(account), refresh, "Bearer", jwtService.accessExpiresInSeconds(), account.getId(), account.getEmail(), account.getRole().name());
    }

    private java.time.Duration jwtServicePropertiesTtl() {
        return jwtService.refreshTokenTtl();
    }

    private String hash(String value) {
        try {
            return java.util.HexFormat.of().formatHex(java.security.MessageDigest.getInstance("SHA-256").digest(value.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
        } catch (java.security.NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}

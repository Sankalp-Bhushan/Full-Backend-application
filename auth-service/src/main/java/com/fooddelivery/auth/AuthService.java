package com.fooddelivery.auth;

import com.fooddelivery.common.JwtSupport;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
public class AuthService {

    private static final String CUSTOMER = "CUSTOMER";
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public RegisteredUserResponse register(RegisterRequest request) {
        String email = normalize(request.email());
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("A user with this email already exists");
        }
        userRepository.save(new UserAccount(email, passwordEncoder.encode(request.password()), CUSTOMER));
        return new RegisteredUserResponse(email, CUSTOMER);
    }

    public LoginResponse login(LoginRequest request) {
        UserAccount account = userRepository.findByEmail(normalize(request.email())).orElse(null);
        if (account == null || !passwordEncoder.matches(request.password(), account.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid email or password");
        }
        return new LoginResponse(
                JwtSupport.issue(account.getEmail(), account.getRole()),
                "Bearer",
                account.getRole()
        );
    }

    private String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}

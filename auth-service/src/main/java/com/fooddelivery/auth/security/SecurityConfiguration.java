package com.fooddelivery.auth.security;

import com.fooddelivery.auth.config.OAuthProperties;
import com.fooddelivery.auth.service.AuthService;
import com.fooddelivery.auth.api.LoginResponse;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandlerImpl;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

@Configuration
@EnableMethodSecurity
public class SecurityConfiguration {

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, JwtAuthenticationFilter jwtFilter, AuthService authService, ObjectMapper objectMapper, OAuthProperties oauthProperties) throws Exception {
        return http
                .csrf(csrf -> csrf.disable())
                // OAuth2 authorization uses a short-lived session only for its state parameter; API requests remain JWT based.
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))
                .authorizeHttpRequests(authorize -> authorize
                        .requestMatchers("/api/auth/register", "/api/auth/login", "/api/auth/refresh", "/api/auth/refresh-cookie", "/api/auth/password/reset/**", "/oauth2/**", "/login/**", "/actuator/health/**", "/swagger-ui/**", "/v3/api-docs/**").permitAll()
                        .anyRequest().authenticated())
                .oauth2Login(oauth -> oauth.successHandler((request, response, authentication) -> {
                    OidcUser user = (OidcUser) authentication.getPrincipal();
                    LoginResponse tokens = authService.loginGoogle(user.getSubject(), user.getEmail(), Boolean.TRUE.equals(user.getEmailVerified()));
                    response.addHeader("Set-Cookie", "auth_refresh=" + tokens.refreshToken() + "; Path=/api/auth; HttpOnly; SameSite=Lax" + (oauthProperties.cookieSecure() ? "; Secure" : ""));
                    response.sendRedirect(oauthProperties.successRedirect());
                }))
                .exceptionHandling(errors -> errors.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)).accessDeniedHandler(new AccessDeniedHandlerImpl()))
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
    }
}

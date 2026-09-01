package com.fooddelivery.auth.entities;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "authentication_identities", uniqueConstraints = @UniqueConstraint(name = "uk_authentication_identity_provider_subject", columnNames = {"provider", "provider_subject"}))
public class AuthenticationIdentity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private UserAccount user;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private AuthenticationProvider provider;
    @Column(name = "provider_subject", nullable = false, length = 512)
    private String providerSubject;
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected AuthenticationIdentity() {
    }

    public AuthenticationIdentity(UserAccount user, AuthenticationProvider provider, String providerSubject) {
        this.user = user;
        this.provider = provider;
        this.providerSubject = providerSubject;
    }

    @PrePersist
    void created() {
        createdAt = updatedAt = Instant.now();
    }

    @PreUpdate
    void updated() {
        updatedAt = Instant.now();
    }

    public UserAccount getUser() {
        return user;
    }
}

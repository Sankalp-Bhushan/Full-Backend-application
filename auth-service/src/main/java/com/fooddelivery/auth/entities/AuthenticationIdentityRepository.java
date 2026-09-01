package com.fooddelivery.auth.entities;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AuthenticationIdentityRepository extends JpaRepository<AuthenticationIdentity, Long> {
    Optional<AuthenticationIdentity> findByProviderAndProviderSubject(AuthenticationProvider provider, String providerSubject);
}

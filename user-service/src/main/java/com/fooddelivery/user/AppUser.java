package com.fooddelivery.user;

import jakarta.persistence.*;

@Entity
@Table(name = "app_users")
public class AppUser {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 120)
    private String name;
    @Column(nullable = false, unique = true, length = 320)
    private String email;
    @Column(nullable = false, length = 32)
    private String role;
    @Column(length = 30)
    private String phone;

    protected AppUser() {
    }

    public AppUser(String name, String email, String role, String phone) {
        this.name = name;
        this.email = email;
        this.role = role;
        this.phone = phone;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }

    public String getPhone() {
        return phone;
    }

    public void update(String name, String phone) {
        this.name = name;
        this.phone = phone;
    }
}

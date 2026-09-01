package com.fooddelivery.restaurant;

import jakarta.persistence.*;

@Entity
@Table(name = "restaurants")
public class Restaurant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 120)
    private String name;
    @Column(nullable = false, length = 255)
    private String address;
    @Column(nullable = false, length = 80)
    private String cuisine;
    @Column(nullable = false)
    private boolean active;

    protected Restaurant() {
    }

    public Restaurant(String name, String address, String cuisine) {
        this.name = name;
        this.address = address;
        this.cuisine = cuisine;
        this.active = true;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getAddress() {
        return address;
    }

    public String getCuisine() {
        return cuisine;
    }

    public boolean isActive() {
        return active;
    }
}

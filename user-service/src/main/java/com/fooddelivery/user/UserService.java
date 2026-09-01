package com.fooddelivery.user;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {
    private final UserRepository repository;

    public UserService(UserRepository repository) {
        this.repository = repository;
    }

    public List<UserResponse> list() {
        return repository.findAll().stream().map(this::map).toList();
    }

    public UserResponse create(CreateUserRequest r) {
        if (repository.existsByEmail(r.email())) throw new IllegalArgumentException("Email already exists");
        return map(repository.save(new AppUser(r.name(), r.email(), r.role(), r.phone())));
    }

    public UserResponse save(Long id, UserRequest r) {
        AppUser u = repository.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found"));
        u.update(r.name(), r.phone());
        return map(repository.save(u));
    }

    private UserResponse map(AppUser u) {
        return new UserResponse(u.getId(), u.getName(), u.getEmail(), u.getRole(), u.getPhone());
    }
}

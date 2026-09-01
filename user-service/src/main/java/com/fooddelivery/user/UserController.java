package com.fooddelivery.user;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserService service;

    public UserController(UserService service) {
        this.service = service;
    }

    @GetMapping
    public List<UserResponse> list() {
        return service.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse create(@RequestHeader(value = "X-Authenticated-Role", required = false) String authenticatedRole, @Valid @RequestBody CreateUserRequest request) {
        if (!"ADMIN".equals(authenticatedRole))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin role required");
        return service.create(request);
    }

    @PutMapping("/{id}")
    public UserResponse save(@PathVariable Long id, @Valid @RequestBody UserRequest request) {
        return service.save(id, request);
    }
}

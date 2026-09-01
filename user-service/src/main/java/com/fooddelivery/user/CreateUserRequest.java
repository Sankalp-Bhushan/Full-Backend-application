package com.fooddelivery.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record CreateUserRequest(@NotBlank String name, @NotBlank @Email String email,
                                @NotBlank @Pattern(regexp = "CUSTOMER|RIDER") String role, String phone) {
}

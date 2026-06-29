package com.medifind.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequest {

    @NotBlank(message = "Identifier (username, email, or phone) is required")
    @com.fasterxml.jackson.annotation.JsonAlias({"username", "emailOrPhone"})
    private String identifier;

    @NotBlank(message = "Password is required")
    private String password;
}

package com.medifind.security;

import java.util.UUID;

public record UserPrincipal(UUID id, String emailOrPhone, String role) {
}

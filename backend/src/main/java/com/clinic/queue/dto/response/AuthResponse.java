package com.clinic.queue.dto.response;

import com.clinic.queue.enums.Role;

public record AuthResponse(
        Long userId,
        String name,
        String email,
        Role role,
        String token,
        String tokenType
) {
}
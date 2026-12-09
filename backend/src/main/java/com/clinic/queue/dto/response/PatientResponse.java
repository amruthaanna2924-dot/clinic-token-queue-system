package com.clinic.queue.dto.response;

import java.time.Instant;

public record PatientResponse(
        Long id,
        String name,
        String phone,
        Instant createdAt
) {
}
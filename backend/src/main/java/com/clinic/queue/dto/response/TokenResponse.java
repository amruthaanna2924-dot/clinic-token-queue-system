package com.clinic.queue.dto.response;

import com.clinic.queue.enums.TokenStatus;

import java.time.Instant;
import java.time.LocalDate;

public record TokenResponse(
        Long id,
        Integer tokenNumber,
        Long patientId,
        String patientName,
        Long doctorId,
        String doctorName,
        LocalDate queueDate,
        TokenStatus status,
        Instant issuedAt,
        Instant calledAt,
        Instant completedAt
) {
}
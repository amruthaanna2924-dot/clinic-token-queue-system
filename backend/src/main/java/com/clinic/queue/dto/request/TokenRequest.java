package com.clinic.queue.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record TokenRequest(

        @NotNull(message = "Patient ID is required")
        @Positive(message = "Invalid patient ID")
        Long patientId,

        @NotNull(message = "Doctor ID is required")
        @Positive(message = "Invalid doctor ID")
        Long doctorId
) {
}
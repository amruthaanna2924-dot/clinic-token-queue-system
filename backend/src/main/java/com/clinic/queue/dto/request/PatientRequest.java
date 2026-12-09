package com.clinic.queue.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record PatientRequest(

        @NotBlank(message = "Patient name is required")
        @Size(max = 100)
        String name,

        @NotBlank(message = "Phone number is required")
        @Size(max = 20)
        @Pattern(
                regexp = "^\\+?[0-9]{7,15}$",
                message = "Invalid phone number"
        )
        String phone
) {
}
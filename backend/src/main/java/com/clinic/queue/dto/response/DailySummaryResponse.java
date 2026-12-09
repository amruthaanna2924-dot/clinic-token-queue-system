package com.clinic.queue.dto.response;

import java.time.LocalDate;

public record DailySummaryResponse(
        Long doctorId,
        String doctorName,
        LocalDate queueDate,
        long totalTokens,
        long patientsSeen,
        long skippedPatients,
        long waitingPatients,
        long inConsultation,
        double averageWaitingMinutes
) {
}
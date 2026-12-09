package com.clinic.queue.dto.response;

import java.time.LocalDate;
import java.util.List;

public record PublicDisplayResponse(
        Long doctorId,
        String doctorName,
        LocalDate queueDate,
        Integer nowServing,
        List<Integer> nextTokens
) {
}
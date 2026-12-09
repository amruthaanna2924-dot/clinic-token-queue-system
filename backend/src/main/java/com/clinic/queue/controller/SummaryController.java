package com.clinic.queue.controller;

import com.clinic.queue.dto.response.DailySummaryResponse;
import com.clinic.queue.service.SummaryService;

import lombok.RequiredArgsConstructor;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/summary")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('RECEPTIONIST', 'DOCTOR')")
public class SummaryController {

    private final SummaryService summaryService;

    @GetMapping("/daily")
    public ResponseEntity<DailySummaryResponse> getDailySummary(

            @RequestParam(required = false)
            Long doctorId,

            @RequestParam(required = false)
            @DateTimeFormat(
                    iso = DateTimeFormat.ISO.DATE
            )
            LocalDate date,

            Authentication authentication
    ) {

        return ResponseEntity.ok(
                summaryService.getDailySummary(
                        doctorId,
                        date,
                        authentication.getName()
                )
        );
    }
}
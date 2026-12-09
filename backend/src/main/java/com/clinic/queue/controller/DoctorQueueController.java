package com.clinic.queue.controller;

import com.clinic.queue.dto.response.TokenResponse;
import com.clinic.queue.service.DoctorQueueService;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/doctor")
@RequiredArgsConstructor
@PreAuthorize("hasRole('DOCTOR')")
public class DoctorQueueController {

    private final DoctorQueueService doctorQueueService;

    @GetMapping("/queue")
    public ResponseEntity<Page<TokenResponse>> getMyQueue(

            Authentication authentication,

            @PageableDefault(
                    size = 20,
                    sort = "tokenNumber"
            ) Pageable pageable
    ) {

        return ResponseEntity.ok(
                doctorQueueService.getMyQueue(
                        authentication.getName(),
                        pageable
                )
        );
    }
    @GetMapping("/active")
    public ResponseEntity<TokenResponse> getActiveConsultation(
            Authentication authentication) {

        return doctorQueueService
                .getActiveConsultation(authentication.getName())
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PostMapping("/call-next")
    public ResponseEntity<TokenResponse> callNext(
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                doctorQueueService.callNext(
                        authentication.getName()
                )
        );
    }
}
package com.clinic.queue.controller;

import com.clinic.queue.dto.request.TokenRequest;
import com.clinic.queue.dto.response.TokenResponse;
import com.clinic.queue.service.TokenService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/tokens")
@RequiredArgsConstructor
public class TokenController {

    private final TokenService tokenService;

    @PostMapping
    @PreAuthorize("hasRole('RECEPTIONIST')")
    public ResponseEntity<TokenResponse> issueToken(
            @Valid @RequestBody TokenRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(tokenService.issueToken(request));
    }

    @GetMapping
    @PreAuthorize("hasRole('RECEPTIONIST')")
    public ResponseEntity<Page<TokenResponse>> getTokens(

            @RequestParam Long doctorId,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date,

            @PageableDefault(
                    size = 20,
                    sort = "tokenNumber"
            ) Pageable pageable
    ) {

        return ResponseEntity.ok(
                tokenService.getTokens(
                        doctorId,
                        date,
                        pageable
                )
        );
    }
}
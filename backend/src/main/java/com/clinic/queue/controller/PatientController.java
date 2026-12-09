package com.clinic.queue.controller;

import com.clinic.queue.dto.request.PatientRequest;
import com.clinic.queue.dto.response.PatientResponse;
import com.clinic.queue.service.PatientService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/patients")
@RequiredArgsConstructor
@PreAuthorize("hasRole('RECEPTIONIST')")
public class PatientController {

    private final PatientService patientService;

    @PostMapping
    public ResponseEntity<PatientResponse> registerPatient(
            @Valid @RequestBody PatientRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(patientService.registerPatient(request));
    }

    @GetMapping
    public ResponseEntity<Page<PatientResponse>> getPatients(
            @PageableDefault(
                    size = 20,
                    sort = "id",
                    direction = Sort.Direction.DESC
            ) Pageable pageable
    ) {

        return ResponseEntity.ok(
                patientService.getPatients(pageable)
        );
    }
}
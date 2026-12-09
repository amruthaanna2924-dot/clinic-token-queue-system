package com.clinic.queue.controller;

import com.clinic.queue.dto.response.DoctorResponse;
import com.clinic.queue.service.DoctorService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/doctors")
@RequiredArgsConstructor
public class DoctorController {

    private final DoctorService doctorService;

    @GetMapping
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'DOCTOR')")
    public ResponseEntity<List<DoctorResponse>> getDoctors() {

        return ResponseEntity.ok(
                doctorService.getDoctors()
        );
    }
}
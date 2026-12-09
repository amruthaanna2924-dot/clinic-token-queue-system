package com.clinic.queue.controller;

import com.clinic.queue.dto.response.DoctorResponse;
import com.clinic.queue.dto.response.PublicDisplayResponse;
import com.clinic.queue.service.DoctorService;
import com.clinic.queue.service.PublicDisplayService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicDisplayController {

    private final PublicDisplayService publicDisplayService;
    private final DoctorService doctorService;

    @GetMapping("/doctors")
    public ResponseEntity<List<DoctorResponse>> getDoctors() {

        return ResponseEntity.ok(
                doctorService.getDoctors()
        );
    }

    @GetMapping("/display/{doctorId}")
    public ResponseEntity<PublicDisplayResponse> getDisplay(
            @PathVariable Long doctorId
    ) {

        return ResponseEntity.ok(
                publicDisplayService.getDisplay(doctorId)
        );
    }
}
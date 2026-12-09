package com.clinic.queue.service;

import com.clinic.queue.dto.request.PatientRequest;
import com.clinic.queue.dto.response.PatientResponse;
import com.clinic.queue.entity.Patient;
import com.clinic.queue.repository.PatientRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PatientService {

    private final PatientRepository patientRepository;

    @Transactional
    public PatientResponse registerPatient(PatientRequest request) {

        Patient patient = Patient.builder()
                .name(request.name().trim())
                .phone(request.phone().trim())
                .build();

        Patient savedPatient = patientRepository.save(patient);

        return toResponse(savedPatient);
    }

    @Transactional(readOnly = true)
    public Page<PatientResponse> getPatients(Pageable pageable) {

        return patientRepository.findAll(pageable)
                .map(this::toResponse);
    }

    private PatientResponse toResponse(Patient patient) {

        return new PatientResponse(
                patient.getId(),
                patient.getName(),
                patient.getPhone(),
                patient.getCreatedAt()
        );
    }
}
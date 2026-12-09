package com.clinic.queue.service;

import com.clinic.queue.dto.request.TokenRequest;
import com.clinic.queue.dto.response.TokenResponse;
import com.clinic.queue.entity.Patient;
import com.clinic.queue.entity.Token;
import com.clinic.queue.entity.User;
import com.clinic.queue.enums.Role;
import com.clinic.queue.enums.TokenStatus;
import com.clinic.queue.exception.BadRequestException;
import com.clinic.queue.exception.ResourceNotFoundException;
import com.clinic.queue.repository.DailyTokenCounterRepository;
import com.clinic.queue.repository.PatientRepository;
import com.clinic.queue.repository.TokenRepository;
import com.clinic.queue.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.ZoneId;

@Service
@RequiredArgsConstructor
@Slf4j
public class TokenService {

    private final PatientRepository patientRepository;
    private final UserRepository userRepository;
    private final TokenRepository tokenRepository;
    private final DailyTokenCounterRepository counterRepository;

    @Value("${app.clinic.time-zone}")
    private String clinicTimeZone;

    @Transactional
    public TokenResponse issueToken(TokenRequest request) {

        Patient patient = patientRepository
                .findById(request.patientId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Patient not found"
                ));

        User doctor = userRepository
                .findByIdForUpdate(request.doctorId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Doctor not found"
                ));

        if (doctor.getRole() != Role.DOCTOR) {
            throw new BadRequestException(
                    "Selected user is not a doctor"
            );
        }

        LocalDate queueDate = getCurrentQueueDate();

        int nextTokenNumber = counterRepository
                .getNextTokenNumber(
                        doctor.getId(),
                        queueDate
                );

        Token token = Token.builder()
                .patient(patient)
                .doctor(doctor)
                .tokenNumber(nextTokenNumber)
                .queueDate(queueDate)
                .status(TokenStatus.WAITING)
                .build();

        Token savedToken = tokenRepository.save(token);

        log.info(
                "Token {} issued for doctor {} on {}",
                nextTokenNumber,
                doctor.getId(),
                queueDate
        );

        return toResponse(savedToken);
    }

    @Transactional(readOnly = true)
    public Page<TokenResponse> getTokens(
            Long doctorId,
            LocalDate queueDate,
            Pageable pageable
    ) {

        User doctor = userRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Doctor not found"
                ));

        if (doctor.getRole() != Role.DOCTOR) {
            throw new BadRequestException(
                    "Selected user is not a doctor"
            );
        }

        LocalDate selectedDate = queueDate != null
                ? queueDate
                : getCurrentQueueDate();

        return tokenRepository
                .findByDoctorIdAndQueueDate(
                        doctorId,
                        selectedDate,
                        pageable
                )
                .map(this::toResponse);
    }

    public LocalDate getCurrentQueueDate() {

        return LocalDate.now(
                ZoneId.of(clinicTimeZone)
        );
    }

    public TokenResponse toResponse(Token token) {

        return new TokenResponse(
                token.getId(),
                token.getTokenNumber(),
                token.getPatient().getId(),
                token.getPatient().getName(),
                token.getDoctor().getId(),
                token.getDoctor().getName(),
                token.getQueueDate(),
                token.getStatus(),
                token.getIssuedAt(),
                token.getCalledAt(),
                token.getCompletedAt()
        );
    }
}
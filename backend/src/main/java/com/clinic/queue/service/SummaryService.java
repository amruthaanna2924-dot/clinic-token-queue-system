package com.clinic.queue.service;

import com.clinic.queue.dto.response.DailySummaryResponse;
import com.clinic.queue.entity.User;
import com.clinic.queue.enums.Role;
import com.clinic.queue.enums.TokenStatus;
import com.clinic.queue.exception.BadRequestException;
import com.clinic.queue.exception.ResourceNotFoundException;
import com.clinic.queue.repository.TokenRepository;
import com.clinic.queue.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class SummaryService {

    private final UserRepository userRepository;
    private final TokenRepository tokenRepository;
    private final TokenService tokenService;

    @Transactional(readOnly = true)
    public DailySummaryResponse getDailySummary(
            Long doctorId,
            LocalDate date,
            String email
    ) {

        User currentUser = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        ));

        Long selectedDoctorId = doctorId;

        if (currentUser.getRole() == Role.DOCTOR) {

            if (doctorId != null
                    && !doctorId.equals(currentUser.getId())) {

                throw new AccessDeniedException(
                        "You cannot view another doctor's summary"
                );
            }

            selectedDoctorId = currentUser.getId();

        } else if (currentUser.getRole() == Role.RECEPTIONIST) {

            if (doctorId == null) {
                throw new BadRequestException(
                        "Doctor ID is required"
                );
            }

        } else {
            throw new AccessDeniedException(
                    "Access denied"
            );
        }

        User doctor = userRepository
                .findById(selectedDoctorId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Doctor not found"
                        ));

        if (doctor.getRole() != Role.DOCTOR) {
            throw new BadRequestException(
                    "Selected user is not a doctor"
            );
        }

        LocalDate queueDate = date != null
                ? date
                : tokenService.getCurrentQueueDate();

        long patientsSeen = tokenRepository
                .countByDoctorIdAndQueueDateAndStatus(
                        doctor.getId(),
                        queueDate,
                        TokenStatus.DONE
                );

        long skippedPatients = tokenRepository
                .countByDoctorIdAndQueueDateAndStatus(
                        doctor.getId(),
                        queueDate,
                        TokenStatus.SKIPPED
                );

        long waitingPatients = tokenRepository
                .countByDoctorIdAndQueueDateAndStatus(
                        doctor.getId(),
                        queueDate,
                        TokenStatus.WAITING
                );

        long inConsultation = tokenRepository
                .countByDoctorIdAndQueueDateAndStatus(
                        doctor.getId(),
                        queueDate,
                        TokenStatus.IN_CONSULTATION
                );

        long totalTokens = patientsSeen
                + skippedPatients
                + waitingPatients
                + inConsultation;

        Double average = tokenRepository
                .findAverageWaitingMinutes(
                        doctor.getId(),
                        queueDate
                );

        double averageWaitingMinutes = average == null
                ? 0.0
                : Math.round(average * 100.0) / 100.0;

        return new DailySummaryResponse(
                doctor.getId(),
                doctor.getName(),
                queueDate,
                totalTokens,
                patientsSeen,
                skippedPatients,
                waitingPatients,
                inConsultation,
                averageWaitingMinutes
        );
    }
}
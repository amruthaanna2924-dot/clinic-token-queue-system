package com.clinic.queue.service;

import com.clinic.queue.dto.response.TokenResponse;
import com.clinic.queue.entity.Token;
import com.clinic.queue.entity.User;
import com.clinic.queue.enums.Role;
import com.clinic.queue.enums.TokenStatus;
import com.clinic.queue.exception.ConflictException;
import com.clinic.queue.exception.ResourceNotFoundException;
import com.clinic.queue.repository.TokenRepository;
import com.clinic.queue.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class DoctorQueueService {

    private final UserRepository userRepository;
    private final TokenRepository tokenRepository;
    private final TokenService tokenService;

    @Transactional(readOnly = true)
    public Page<TokenResponse> getMyQueue(
            String email,
            Pageable pageable
    ) {

        User doctor = getDoctor(email);

        return tokenRepository
                .findByDoctorIdAndQueueDate(
                        doctor.getId(),
                        tokenService.getCurrentQueueDate(),
                        pageable
                )
                .map(tokenService::toResponse);
    }
    @Transactional(readOnly = true)
    public Optional<TokenResponse> getActiveConsultation(String email) {

        User doctor = getDoctor(email);

        return tokenRepository
                .findByDoctorIdAndStatus(
                        doctor.getId(),
                        TokenStatus.IN_CONSULTATION
                )
                .map(tokenService::toResponse);
    }

    @Transactional
    public TokenResponse callNext(String email) {

        User doctor = getLockedDoctor(email);

        LocalDate queueDate =
                tokenService.getCurrentQueueDate();

        boolean activeConsultationExists =
                tokenRepository.findByDoctorIdAndStatus(
                        doctor.getId(),
                        TokenStatus.IN_CONSULTATION
                ).isPresent();

        if (activeConsultationExists) {
            throw new ConflictException(
                    "Complete or skip the active consultation "
                            + "before calling the next patient"
            );
        }

        Token nextToken = tokenRepository
                .findFirstByDoctorIdAndQueueDateAndStatusOrderByTokenNumberAsc(
                        doctor.getId(),
                        queueDate,
                        TokenStatus.WAITING
                )
                .orElseThrow(() -> new ConflictException(
                        "No waiting patients in the queue"
                ));

        nextToken.setStatus(TokenStatus.IN_CONSULTATION);
        nextToken.setCalledAt(Instant.now());

        Token savedToken = tokenRepository.save(nextToken);

        log.info(
                "Doctor {} called token {}",
                doctor.getId(),
                savedToken.getTokenNumber()
        );

        return tokenService.toResponse(savedToken);
    }

    @Transactional
    public TokenResponse completeToken(
            Long tokenId,
            String email
    ) {

        User doctor = getLockedDoctor(email);

        Token token = getOwnedToken(tokenId, doctor);

        if (token.getStatus()
                != TokenStatus.IN_CONSULTATION) {

            throw new ConflictException(
                    "Only a token in consultation can be completed"
            );
        }

        token.setStatus(TokenStatus.DONE);
        token.setCompletedAt(Instant.now());

        Token savedToken = tokenRepository.save(token);

        log.info(
                "Doctor {} completed token {}",
                doctor.getId(),
                savedToken.getTokenNumber()
        );

        return tokenService.toResponse(savedToken);
    }

    @Transactional
    public TokenResponse skipToken(
            Long tokenId,
            String email
    ) {

        User doctor = getLockedDoctor(email);

        Token token = getOwnedToken(tokenId, doctor);

        if (token.getStatus() != TokenStatus.WAITING
                && token.getStatus()
                != TokenStatus.IN_CONSULTATION) {

            throw new ConflictException(
                    "Only waiting or active tokens can be skipped"
            );
        }

        token.setStatus(TokenStatus.SKIPPED);
        token.setCompletedAt(Instant.now());

        Token savedToken = tokenRepository.save(token);

        log.info(
                "Doctor {} skipped token {}",
                doctor.getId(),
                savedToken.getTokenNumber()
        );

        return tokenService.toResponse(savedToken);
    }

    private User getDoctor(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Doctor not found"
                        ));

        if (user.getRole() != Role.DOCTOR) {
            throw new AccessDeniedException(
                    "Only doctors can perform this operation"
            );
        }

        return user;
    }

    private User getLockedDoctor(String email) {

        User doctor = getDoctor(email);

        return userRepository
                .findByIdForUpdate(doctor.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Doctor not found"
                        ));
    }

    private Token getOwnedToken(
            Long tokenId,
            User doctor
    ) {

        Token token = tokenRepository.findById(tokenId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Token not found"
                        ));

        if (!token.getDoctor().getId()
                .equals(doctor.getId())) {

            throw new AccessDeniedException(
                    "You cannot modify another doctor's token"
            );
        }

        return token;
    }
}
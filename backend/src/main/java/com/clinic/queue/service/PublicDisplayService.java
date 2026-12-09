package com.clinic.queue.service;

import com.clinic.queue.dto.response.PublicDisplayResponse;
import com.clinic.queue.entity.Token;
import com.clinic.queue.entity.User;
import com.clinic.queue.enums.Role;
import com.clinic.queue.enums.TokenStatus;
import com.clinic.queue.exception.BadRequestException;
import com.clinic.queue.exception.ResourceNotFoundException;
import com.clinic.queue.repository.TokenRepository;
import com.clinic.queue.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PublicDisplayService {

    private final UserRepository userRepository;
    private final TokenRepository tokenRepository;
    private final TokenService tokenService;

    @Transactional(readOnly = true)
    public PublicDisplayResponse getDisplay(Long doctorId) {

        User doctor = userRepository.findById(doctorId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Doctor not found"
                        ));

        if (doctor.getRole() != Role.DOCTOR) {
            throw new BadRequestException(
                    "Selected user is not a doctor"
            );
        }

        LocalDate queueDate =
                tokenService.getCurrentQueueDate();

        Integer nowServing = tokenRepository
                .findByDoctorIdAndStatus(
                        doctorId,
                        TokenStatus.IN_CONSULTATION
                )
                .filter(token ->
                        queueDate.equals(token.getQueueDate()))
                .map(Token::getTokenNumber)
                .orElse(null);

        List<Integer> nextTokens = tokenRepository
                .findTop5ByDoctorIdAndQueueDateAndStatusOrderByTokenNumberAsc(
                        doctorId,
                        queueDate,
                        TokenStatus.WAITING
                )
                .stream()
                .map(Token::getTokenNumber)
                .toList();

        return new PublicDisplayResponse(
                doctor.getId(),
                doctor.getName(),
                queueDate,
                nowServing,
                nextTokens
        );
    }
}
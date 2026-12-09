package com.clinic.queue.service;

import com.clinic.queue.dto.response.TokenResponse;
import com.clinic.queue.entity.Patient;
import com.clinic.queue.entity.Token;
import com.clinic.queue.entity.User;
import com.clinic.queue.enums.Role;
import com.clinic.queue.enums.TokenStatus;
import com.clinic.queue.exception.ConflictException;
import com.clinic.queue.repository.TokenRepository;
import com.clinic.queue.repository.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DoctorQueueServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private TokenRepository tokenRepository;

    @Mock
    private TokenService tokenService;

    @InjectMocks
    private DoctorQueueService doctorQueueService;

    private User doctor;
    private Patient patient;
    private Token token;
    private LocalDate today;

    private static final String DOCTOR_EMAIL =
            "doctor@clinic.com";

    @BeforeEach
    void setUp() {

        today = LocalDate.now(
                ZoneId.of("Asia/Kolkata")
        );

        doctor = User.builder()
                .id(2L)
                .name("Dr. Anjali")
                .email(DOCTOR_EMAIL)
                .role(Role.DOCTOR)
                .build();

        patient = Patient.builder()
                .id(1L)
                .name("Rahul Kumar")
                .phone("9000000001")
                .build();

        token = Token.builder()
                .id(100L)
                .tokenNumber(3)
                .patient(patient)
                .doctor(doctor)
                .queueDate(today)
                .status(TokenStatus.WAITING)
                .issuedAt(Instant.now())
                .build();

        when(userRepository.findByEmail(DOCTOR_EMAIL))
                .thenReturn(Optional.of(doctor));

        when(userRepository.findByIdForUpdate(2L))
                .thenReturn(Optional.of(doctor));
    }

    @Test
    void shouldCallNextWaitingPatient() {

        // Arrange

        when(tokenService.getCurrentQueueDate())
                .thenReturn(today);

        when(tokenRepository.findByDoctorIdAndStatus(
                2L, TokenStatus.IN_CONSULTATION
        )).thenReturn(Optional.empty());

        when(tokenRepository
                .findFirstByDoctorIdAndQueueDateAndStatusOrderByTokenNumberAsc(
                        2L, today, TokenStatus.WAITING
                )).thenReturn(Optional.of(token));

        when(tokenRepository.save(any(Token.class)))
                .thenReturn(token);

        when(tokenService.toResponse(any(Token.class)))
                .thenAnswer(invocation ->
                        createResponse(invocation.getArgument(0)));

        // Act

        TokenResponse response =
                doctorQueueService.callNext(DOCTOR_EMAIL);

        // Assert

        assertNotNull(response);

        assertEquals(
                TokenStatus.IN_CONSULTATION,
                response.status()
        );

        assertEquals(3, response.tokenNumber());

        assertNotNull(token.getCalledAt());

        verify(tokenRepository)
                .findFirstByDoctorIdAndQueueDateAndStatusOrderByTokenNumberAsc(
                        2L, today, TokenStatus.WAITING
                );

        verify(tokenRepository).save(token);
    }

    @Test
    void shouldRejectCallNextWhenConsultationIsActive() {

        // Arrange

        token.setStatus(TokenStatus.IN_CONSULTATION);

        when(tokenService.getCurrentQueueDate())
                .thenReturn(today);

        when(tokenRepository.findByDoctorIdAndStatus(
                2L, TokenStatus.IN_CONSULTATION
        )).thenReturn(Optional.of(token));

        // Act and Assert

        assertThrows(
                ConflictException.class,
                () -> doctorQueueService.callNext(DOCTOR_EMAIL)
        );

        verify(tokenRepository, never())
                .save(any(Token.class));
    }

    @Test
    void shouldCompleteActiveConsultation() {

        // Arrange

        token.setStatus(TokenStatus.IN_CONSULTATION);
        token.setCalledAt(Instant.now());

        when(tokenRepository.findById(100L))
                .thenReturn(Optional.of(token));

        when(tokenRepository.save(any(Token.class)))
                .thenReturn(token);

        when(tokenService.toResponse(any(Token.class)))
                .thenAnswer(invocation ->
                        createResponse(invocation.getArgument(0)));

        // Act

        TokenResponse response =
                doctorQueueService.completeToken(
                        100L, DOCTOR_EMAIL
                );

        // Assert

        assertEquals(TokenStatus.DONE, response.status());

        assertNotNull(token.getCompletedAt());

        verify(tokenRepository).save(token);
    }

    @Test
    void shouldRejectModificationOfAnotherDoctorsToken() {

        // Arrange

        User anotherDoctor = User.builder()
                .id(3L)
                .name("Dr. John Mathew")
                .email("john@clinic.com")
                .role(Role.DOCTOR)
                .build();

        token.setDoctor(anotherDoctor);
        token.setStatus(TokenStatus.IN_CONSULTATION);

        when(tokenRepository.findById(100L))
                .thenReturn(Optional.of(token));

        // Act and Assert

        assertThrows(
                AccessDeniedException.class,
                () -> doctorQueueService.completeToken(
                        100L, DOCTOR_EMAIL
                )
        );

        verify(tokenRepository, never())
                .save(any(Token.class));
    }

    private TokenResponse createResponse(Token token) {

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
package com.clinic.queue.service;

import com.clinic.queue.dto.request.TokenRequest;
import com.clinic.queue.dto.response.TokenResponse;
import com.clinic.queue.entity.Patient;
import com.clinic.queue.entity.Token;
import com.clinic.queue.entity.User;
import com.clinic.queue.enums.Role;
import com.clinic.queue.enums.TokenStatus;
import com.clinic.queue.exception.BadRequestException;
import com.clinic.queue.repository.DailyTokenCounterRepository;
import com.clinic.queue.repository.PatientRepository;
import com.clinic.queue.repository.TokenRepository;
import com.clinic.queue.repository.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TokenServiceTest {

    @Mock
    private PatientRepository patientRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private TokenRepository tokenRepository;

    @Mock
    private DailyTokenCounterRepository counterRepository;

    @InjectMocks
    private TokenService tokenService;

    private Patient patient;
    private User doctor;

    @BeforeEach
    void setUp() {

        ReflectionTestUtils.setField(
                tokenService,
                "clinicTimeZone",
                "Asia/Kolkata"
        );

        patient = Patient.builder()
                .id(1L)
                .name("Rahul Kumar")
                .phone("9000000001")
                .build();

        doctor = User.builder()
                .id(2L)
                .name("Dr. Anjali")
                .email("doctor@clinic.com")
                .role(Role.DOCTOR)
                .build();
    }

    @Test
    void shouldIssueTokenSuccessfully() {

        // Arrange

        TokenRequest request = new TokenRequest(1L, 2L);

        LocalDate today = LocalDate.now(
                ZoneId.of("Asia/Kolkata")
        );

        when(patientRepository.findById(1L))
                .thenReturn(Optional.of(patient));

        when(userRepository.findByIdForUpdate(2L))
                .thenReturn(Optional.of(doctor));

        when(counterRepository.getNextTokenNumber(
                2L, today
        )).thenReturn(1);

        when(tokenRepository.save(any(Token.class)))
                .thenAnswer(invocation -> {

                    Token token = invocation.getArgument(0);

                    token.setId(100L);
                    token.setIssuedAt(Instant.now());

                    return token;
                });

        // Act

        TokenResponse response =
                tokenService.issueToken(request);

        // Assert

        assertNotNull(response);
        assertEquals(100L, response.id());
        assertEquals(1, response.tokenNumber());
        assertEquals(1L, response.patientId());
        assertEquals(2L, response.doctorId());
        assertEquals("Rahul Kumar", response.patientName());
        assertEquals(TokenStatus.WAITING, response.status());
        assertEquals(today, response.queueDate());

        verify(counterRepository, times(1))
                .getNextTokenNumber(2L, today);

        verify(tokenRepository, times(1))
                .save(any(Token.class));
    }

    @Test
    void shouldRejectTokenWhenSelectedUserIsNotDoctor() {

        // Arrange

        TokenRequest request = new TokenRequest(1L, 2L);

        doctor.setRole(Role.RECEPTIONIST);

        when(patientRepository.findById(1L))
                .thenReturn(Optional.of(patient));

        when(userRepository.findByIdForUpdate(2L))
                .thenReturn(Optional.of(doctor));

        // Act and Assert

        assertThrows(
                BadRequestException.class,
                () -> tokenService.issueToken(request)
        );

        verifyNoInteractions(counterRepository);

        verify(tokenRepository, never())
                .save(any(Token.class));
    }
}
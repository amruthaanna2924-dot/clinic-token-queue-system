package com.clinic.queue.integration;

import com.clinic.queue.dto.request.TokenRequest;
import com.clinic.queue.dto.response.TokenResponse;
import com.clinic.queue.entity.Patient;
import com.clinic.queue.entity.User;
import com.clinic.queue.enums.Role;
import com.clinic.queue.enums.TokenStatus;
import com.clinic.queue.repository.PatientRepository;
import com.clinic.queue.repository.UserRepository;
import com.clinic.queue.service.TokenService;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.*;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.NONE
)
public  class TokenConcurrencyTest {

    @Autowired
    private TokenService tokenService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void shouldGenerateUniqueSequentialTokensConcurrently()
            throws Exception {

        int requestCount = 20;

        Long doctorId = null;
        Long patientId = null;

        ExecutorService executor =
                Executors.newFixedThreadPool(requestCount);

        CountDownLatch readyLatch =
                new CountDownLatch(requestCount);

        CountDownLatch startLatch =
                new CountDownLatch(1);

        try {

            // Create an isolated test doctor

            User doctor = userRepository.save(
                    User.builder()
                            .name("Concurrency Test Doctor")
                            .email(
                                    "test-" + UUID.randomUUID()
                                            + "@clinic.com"
                            )
                            .passwordHash(
                                    passwordEncoder.encode(
                                            UUID.randomUUID().toString()
                                    )
                            )
                            .role(Role.DOCTOR)
                            .build()
            );

            doctorId = doctor.getId();

            // Create an isolated test patient

            Patient patient = patientRepository.save(
                    Patient.builder()
                            .name("Concurrency Test Patient")
                            .phone("9999999999")
                            .build()
            );

            patientId = patient.getId();

            TokenRequest request =
                    new TokenRequest(patientId, doctorId);

            LocalDate queueDate =
                    tokenService.getCurrentQueueDate();

            List<Future<TokenResponse>> futures =
                    new ArrayList<>();

            // Prepare 20 concurrent requests

            for (int i = 0; i < requestCount; i++) {

                futures.add(executor.submit(() -> {

                    readyLatch.countDown();

                    if (!startLatch.await(
                            30, TimeUnit.SECONDS
                    )) {
                        throw new IllegalStateException(
                                "Start signal timed out"
                        );
                    }

                    return tokenService.issueToken(request);
                }));
            }

            assertTrue(
                    readyLatch.await(30, TimeUnit.SECONDS),
                    "All worker threads must be ready"
            );

            // Release all worker threads together

            startLatch.countDown();

            List<Integer> tokenNumbers = new ArrayList<>();

            for (Future<TokenResponse> future : futures) {

                TokenResponse response =
                        future.get(60, TimeUnit.SECONDS);

                assertNotNull(response);

                assertEquals(
                        TokenStatus.WAITING,
                        response.status()
                );

                assertEquals(
                        doctorId,
                        response.doctorId()
                );

                assertEquals(
                        queueDate,
                        response.queueDate()
                );

                tokenNumbers.add(response.tokenNumber());
            }

            // Verify all requests succeeded

            assertEquals(
                    requestCount,
                    tokenNumbers.size()
            );

            // Verify no duplicate token numbers

            assertEquals(
                    requestCount,
                    new HashSet<>(tokenNumbers).size()
            );

            // Verify sequential numbering

            tokenNumbers.sort(Integer::compareTo);

            List<Integer> expectedNumbers =
                    IntStream.rangeClosed(1, requestCount)
                            .boxed()
                            .toList();

            assertEquals(expectedNumbers, tokenNumbers);

            // Verify actual persisted token numbers

            List<Integer> persistedNumbers =
                    jdbcTemplate.queryForList(
                            """
                            SELECT token_number
                            FROM tokens
                            WHERE doctor_id = ?
                            AND queue_date = ?
                            ORDER BY token_number
                            """,
                            Integer.class,
                            doctorId,
                            queueDate
                    );

            assertEquals(expectedNumbers, persistedNumbers);

            // Verify daily counter

            Integer lastTokenNumber =
                    jdbcTemplate.queryForObject(
                            """
                            SELECT last_token_number
                            FROM daily_token_counter
                            WHERE doctor_id = ?
                            AND queue_date = ?
                            """,
                            Integer.class,
                            doctorId,
                            queueDate
                    );

            assertEquals(
                    requestCount,
                    lastTokenNumber
            );

            System.out.println(
                    "Generated token numbers: " + tokenNumbers
            );

            System.out.println(
                    "Concurrency test passed: "
                            + requestCount
                            + " unique sequential tokens persisted."
            );

        } finally {

            // Stop worker threads before cleaning test data

            startLatch.countDown();

            executor.shutdownNow();

            if (!executor.awaitTermination(
                    60, TimeUnit.SECONDS
            )) {
                throw new IllegalStateException(
                        "Worker threads did not terminate; "
                                + "automatic cleanup was skipped."
                );
            }

            // Delete only records created by this test

            if (doctorId != null) {

                jdbcTemplate.update(
                        "DELETE FROM tokens WHERE doctor_id = ?",
                        doctorId
                );

                jdbcTemplate.update(
                        """
                        DELETE FROM daily_token_counter
                        WHERE doctor_id = ?
                        """,
                        doctorId
                );

                userRepository.deleteById(doctorId);
            }

            if (patientId != null) {
                patientRepository.deleteById(patientId);
            }
        }
    }
}
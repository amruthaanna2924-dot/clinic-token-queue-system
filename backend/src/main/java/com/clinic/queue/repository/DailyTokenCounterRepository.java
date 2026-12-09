package com.clinic.queue.repository;


import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;

@Repository
@RequiredArgsConstructor
public class DailyTokenCounterRepository {

    private final JdbcTemplate jdbcTemplate;

    public int getNextTokenNumber(
            Long doctorId,
            LocalDate queueDate
    ) {

        String sql = """
            INSERT INTO daily_token_counter
                (doctor_id, queue_date, last_token_number)
            VALUES (?, ?, 1)
            ON CONFLICT (doctor_id, queue_date)
            DO UPDATE SET last_token_number =
                daily_token_counter.last_token_number + 1
            RETURNING last_token_number
            """;

        Integer nextNumber = jdbcTemplate.queryForObject(
                sql,
                Integer.class,
                doctorId,
                queueDate
        );

        if (nextNumber == null) {
            throw new IllegalStateException(
                    "Unable to generate token number"
            );
        }

        return nextNumber;
    }
}

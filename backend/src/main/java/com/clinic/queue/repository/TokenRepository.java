package com.clinic.queue.repository;



import com.clinic.queue.entity.Token;
import com.clinic.queue.enums.TokenStatus;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TokenRepository
        extends JpaRepository<Token, Long> {

    Page<Token> findByDoctorIdAndQueueDate(
            Long doctorId,
            LocalDate queueDate,
            Pageable pageable
    );

    Optional<Token>
    findFirstByDoctorIdAndQueueDateAndStatusOrderByTokenNumberAsc(
            Long doctorId,
            LocalDate queueDate,
            TokenStatus status
    );

    Optional<Token> findByDoctorIdAndStatus(
            Long doctorId,
            TokenStatus status
    );

    List<Token>
    findTop5ByDoctorIdAndQueueDateAndStatusOrderByTokenNumberAsc(
            Long doctorId,
            LocalDate queueDate,
            TokenStatus status
    );

    long countByDoctorIdAndQueueDateAndStatus(
            Long doctorId,
            LocalDate queueDate,
            TokenStatus status
    );

    @Query(value = """
        SELECT COALESCE(
            AVG(EXTRACT(EPOCH FROM
                (called_at - issued_at)) / 60.0),
            0
        )
        FROM tokens
        WHERE doctor_id = :doctorId
          AND queue_date = :queueDate
          AND status = 'DONE'
          AND called_at IS NOT NULL
        """, nativeQuery = true)
    Double findAverageWaitingMinutes(
            @Param("doctorId") Long doctorId,
            @Param("queueDate") LocalDate queueDate
    );
}

package com.clinic.queue.entity;



import com.clinic.queue.enums.TokenStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(
        name = "tokens",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_doctor_date_token",
                        columnNames = {
                                "doctor_id",
                                "queue_date",
                                "token_number"
                        }
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Token {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "doctor_id", nullable = false)
    private User doctor;

    @Column(name = "token_number", nullable = false)
    private Integer tokenNumber;

    @Column(name = "queue_date", nullable = false)
    private LocalDate queueDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 25)
    @Builder.Default
    private TokenStatus status = TokenStatus.WAITING;

    @Column(name = "issued_at", nullable = false,
            updatable = false)
    private Instant issuedAt;

    @Column(name = "called_at")
    private Instant calledAt;

    @Column(name = "completed_at")
    private Instant completedAt;

    @PrePersist
    public void prePersist() {
        if (issuedAt == null) {
            issuedAt = Instant.now();
        }

        if (status == null) {
            status = TokenStatus.WAITING;
        }
    }
}

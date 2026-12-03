package com.interview.interview;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PracticeSessionRepository
        extends JpaRepository<PracticeSession, Long> {

    List<PracticeSession> findByUserEmailOrderByCreatedAtDesc(
            String email
    );

    Optional<PracticeSession> findByIdAndUserEmail(
            Long id,
            String email
    );
}

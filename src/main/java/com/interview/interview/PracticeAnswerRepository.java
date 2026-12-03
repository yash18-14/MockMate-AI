package com.interview.interview;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PracticeAnswerRepository
        extends JpaRepository<PracticeAnswer, Long> {

    List<PracticeAnswer> findByPracticeSessionIdOrderByQuestionNumberAsc(
            Long practiceSessionId
    );

    boolean existsByPracticeSessionIdAndQuestionNumber(
            Long practiceSessionId,
            int questionNumber
    );

    Optional<PracticeAnswer> findByIdAndPracticeSessionId(
            Long id,
            Long practiceSessionId
    );
}

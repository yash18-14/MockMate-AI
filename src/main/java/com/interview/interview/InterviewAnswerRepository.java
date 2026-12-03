package com.interview.interview;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InterviewAnswerRepository
        extends JpaRepository<InterviewAnswer, Long> {

    List<InterviewAnswer> findByInterviewSessionId(Long sessionId);

    List<InterviewAnswer> findByInterviewSessionUserEmail(String email);

    // Fetch only answers from completed interviews
    List<InterviewAnswer>
    findByInterviewSessionUserEmailAndInterviewSessionStatus(
            String email,
            String status
    );

    List<InterviewAnswer> findByInterviewSessionIdOrderByScoreDesc(
            Long sessionId
    );

    boolean existsByInterviewSessionIdAndQuestionNumber(
            Long sessionId,
            int questionNumber
    );
}


package com.interview.interview;

import org.springframework.stereotype.Service;
import java.util.List;
import java.util.ArrayList;

@Service
public class InterviewHistoryService {

    private final InterviewSessionRepository sessionRepository;
    private final InterviewAnswerRepository answerRepository;

    public InterviewHistoryService(
            InterviewSessionRepository sessionRepository,
            InterviewAnswerRepository answerRepository) {

        this.sessionRepository = sessionRepository;
        this.answerRepository = answerRepository;
    }

    public List<InterviewHistoryResponse> getUserHistory(String email) {

        List<InterviewSession> sessions =
                sessionRepository.findByUserEmail(email);

        List<InterviewHistoryResponse> history = new ArrayList<>();

        for (InterviewSession session : sessions) {

            InterviewHistoryResponse response = new InterviewHistoryResponse();

            response.setStatus(session.getStatus());
            response.setSessionId(session.getId());
            response.setRole(session.getRole());
            response.setInterviewType(session.getInterviewType());
            response.setExperienceLevel(session.getExperienceLevel());
            response.setDifficulty(session.getDifficulty());
            response.setCreatedAt(session.getCreatedAt());

            List<InterviewAnswer> answers =
                    answerRepository.findByInterviewSessionId(session.getId());

            double averageScore = 0;

            if (!answers.isEmpty()) {
                int totalScore = 0;

                for (InterviewAnswer answer : answers) {
                    totalScore += answer.getScore();
                }

                averageScore = (double) totalScore / answers.size();
                averageScore = Math.round(averageScore * 100.0) / 100.0;
            }

            response.setAverageScore(averageScore);

            history.add(response);
        }

        return history;
    }
}

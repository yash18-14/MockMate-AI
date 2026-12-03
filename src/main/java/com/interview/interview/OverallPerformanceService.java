package com.interview.interview;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class OverallPerformanceService {

    private final InterviewSessionRepository sessionRepository;
    private final InterviewAnswerRepository answerRepository;

    public OverallPerformanceService(
            InterviewSessionRepository sessionRepository,
            InterviewAnswerRepository answerRepository) {

        this.sessionRepository = sessionRepository;
        this.answerRepository = answerRepository;
    }

    public OverallPerformanceResponse getOverallPerformance(String email) {

        List<InterviewSession> sessions =
                sessionRepository.findByUserEmail(email);

        OverallPerformanceResponse response =
                new OverallPerformanceResponse();

        response.setTotalInterviews(sessions.size());

        int totalScore = 0;
        int totalAnswers = 0;
        int highestScore = 0;

        for (InterviewSession session : sessions) {

            List<InterviewAnswer> answers =
                    answerRepository.findByInterviewSessionId(session.getId());

            for (InterviewAnswer answer : answers) {

                totalScore += answer.getScore();
                totalAnswers++;

                if (answer.getScore() > highestScore) {
                    highestScore = answer.getScore();
                }
            }
        }

        response.setTotalQuestionsAttempted(totalAnswers);
        response.setHighestScore(highestScore);

        double averageScore = totalAnswers == 0
                ? 0
                : (double) totalScore / totalAnswers;

        response.setOverallAverageScore(
                Math.round(averageScore * 100.0) / 100.0
        );

        return response;
    }
}
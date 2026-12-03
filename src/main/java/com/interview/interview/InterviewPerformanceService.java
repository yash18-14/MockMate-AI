package com.interview.interview;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class InterviewPerformanceService {

    private final InterviewAnswerRepository answerRepository;
    private final InterviewSessionRepository sessionRepository;

    public InterviewPerformanceService(
            InterviewAnswerRepository answerRepository,
            InterviewSessionRepository sessionRepository) {

        this.answerRepository = answerRepository;
        this.sessionRepository = sessionRepository;
    }


    public InterviewPerformanceResponse getPerformance(Long sessionId) {

        InterviewSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Interview session not found"));

        List<InterviewAnswer> answers =
                answerRepository.findByInterviewSessionId(sessionId);

        InterviewPerformanceResponse response =
                new InterviewPerformanceResponse();

        int totalQuestions = session.getTotalQuestions();
        int attemptedQuestions = answers.size();

        response.setSessionId(sessionId);
        response.setTotalQuestions(totalQuestions);
        response.setTotalQuestionsAttempted(attemptedQuestions);
        response.setRemainingQuestions(
                Math.max(0, totalQuestions - attemptedQuestions)
        );
        response.setStatus(session.getStatus());

        double completionPercentage = totalQuestions > 0
                ? (double) attemptedQuestions / totalQuestions * 100
                : 0;

        response.setCompletionPercentage(
                Math.round(completionPercentage * 100.0) / 100.0
        );

        if (answers.isEmpty()) {
            response.setAverageScore(0);
            response.setHighestScore(0);
            return response;
        }

        int totalScore = 0;
        int highestScore = 0;

        for (InterviewAnswer answer : answers) {
            totalScore += answer.getScore();

            if (answer.getScore() > highestScore) {
                highestScore = answer.getScore();
            }
        }

        double averageScore = (double) totalScore / answers.size();

        response.setAverageScore(Math.round(averageScore * 100.0) / 100.0);
        response.setHighestScore(highestScore);

        return response;
    }

}
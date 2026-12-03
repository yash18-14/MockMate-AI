package com.interview.interview;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Service
public class PerformanceInsightsService {

    private final InterviewAnswerRepository answerRepository;

    public PerformanceInsightsService(
            InterviewAnswerRepository answerRepository) {
        this.answerRepository = answerRepository;
    }

    public PerformanceInsightsResponse getInsights(String email) {

        List<InterviewAnswer> answers =
                answerRepository.findByInterviewSessionUserEmail(email);

        Set<String> strengths = new LinkedHashSet<>();
        Set<String> weaknesses = new LinkedHashSet<>();
        Set<String> recommendations = new LinkedHashSet<>();

        for (InterviewAnswer answer : answers) {

            String feedback = answer.getFeedback();
            String suggestion = answer.getSuggestion();

            if (answer.getScore() >= 7) {
                if (feedback != null && !feedback.isBlank()) {
                    strengths.add(feedback);
                }
            }

            if (answer.getScore() <= 5) {
                if (feedback != null && !feedback.isBlank()) {
                    weaknesses.add(feedback);
                }
            }

            if (suggestion != null && !suggestion.isBlank()) {
                recommendations.add(suggestion);
            }
        }

        PerformanceInsightsResponse response =
                new PerformanceInsightsResponse();

        response.setStrengths(new ArrayList<>(strengths));
        response.setWeaknesses(new ArrayList<>(weaknesses));
        response.setRecommendations(new ArrayList<>(recommendations));

        return response;
    }
}

package com.interview.interview;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class InterviewDetailsService {

    private final InterviewAnswerRepository answerRepository;

    public InterviewDetailsService(InterviewAnswerRepository answerRepository) {
        this.answerRepository = answerRepository;
    }

    public List<InterviewAnswerResponse> getInterviewDetails(Long sessionId) {

        List<InterviewAnswer> answers =
                answerRepository.findByInterviewSessionId(sessionId);

        return answers.stream().map(answer -> {

            InterviewAnswerResponse response = new InterviewAnswerResponse();

            response.setQuestionNumber(answer.getQuestionNumber());
            response.setQuestionText(answer.getQuestionText());
            response.setCandidateAnswer(answer.getCandidateAnswer());
            response.setScore(answer.getScore());
            response.setFeedback(answer.getFeedback());
            response.setSuggestion(answer.getSuggestion());

            return response;

        }).toList();
    }
}
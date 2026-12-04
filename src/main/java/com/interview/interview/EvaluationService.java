
package com.interview.interview;

import org.springframework.stereotype.Service;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.core.context.SecurityContextHolder;

@Service
public class EvaluationService {

    private final GeminiService geminiService;
    private final InterviewAnswerRepository answerRepository;
    private final InterviewSessionRepository sessionRepository;

    private final ObjectMapper mapper = new ObjectMapper();

    public EvaluationService(
            GeminiService geminiService,
            InterviewAnswerRepository answerRepository,
            InterviewSessionRepository sessionRepository) {

        this.geminiService = geminiService;
        this.answerRepository = answerRepository;
        this.sessionRepository = sessionRepository;
    }

    public AnswerEvaluation evaluateAnswer(AnswerRequest request, String questionText) {

        InterviewSession session = sessionRepository.findById(request.getSessionId())
                .orElseThrow(() -> new RuntimeException("Interview session not found"));

        // 1. Ownership validation
        String loggedInEmail = SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();

        if (!session.getUser().getEmail().equals(loggedInEmail)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to access this interview session"
            );
        }

        // 2. Completed interview validation
        if ("COMPLETED".equals(session.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Interview is already completed"
            );
        }

        // 3. Question number validation
        if (request.getQuestionNumber() < 1 ||
                request.getQuestionNumber() > session.getTotalQuestions()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid question number"
            );
        }

        // 4. Duplicate answer protection
        if (answerRepository.existsByInterviewSessionIdAndQuestionNumber(
                request.getSessionId(),
                request.getQuestionNumber())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This question has already been answered"
            );
        }

        // 5. Gemini evaluation
        String prompt = "Act as a professional interviewer. " +
                "Evaluate the candidate's answer fairly. " +
                "Question: " + questionText +
                "\nCandidate's answer: " + request.getAnswer() +
                "\nReturn ONLY a valid JSON object. " +
                "Do not use Markdown or code fences. " +
                "Use exactly these fields: " +
                "{\"score\": 7, \"feedback\": \"Your feedback\", " +
                "\"suggestion\": \"How to improve\"}. " +
                "Score must be an integer between 0 and 10.";

        long geminiStartTime = System.currentTimeMillis();
        System.out.println("Starting Gemini evaluation...");

        String aiResponse = geminiService.generateResponse(prompt);

        System.out.println(
                "Gemini evaluation time: "
                        + (System.currentTimeMillis() - geminiStartTime)
                        + " ms"
        );

        try {
            // Remove Markdown code fences if Gemini adds them
            String cleanedResponse = aiResponse.trim();

            if (cleanedResponse.startsWith("```")) {
                cleanedResponse = cleanedResponse.replaceFirst(
                        "^```(?:json)?\\s*", ""
                );

                cleanedResponse = cleanedResponse.replaceFirst(
                        "\\s*```$", ""
                );
            }

            JsonNode json = mapper.readTree(cleanedResponse);

            if (json == null ||
                    !json.has("score") ||
                    !json.has("feedback") ||
                    !json.has("suggestion") ||
                    !json.get("score").canConvertToInt() ||
                    !json.get("feedback").isTextual() ||
                    !json.get("suggestion").isTextual()) {

                throw new IllegalArgumentException(
                        "Gemini returned incomplete or invalid evaluation JSON"
                );
            }

            int score = json.get("score").asInt();

            if (score < 0 || score > 10) {
                throw new IllegalArgumentException(
                        "Evaluation score must be between 0 and 10"
                );
            }

            AnswerEvaluation evaluation = new AnswerEvaluation();

            evaluation.setQuestionNumber(request.getQuestionNumber());
            evaluation.setScore(score);
            evaluation.setFeedback(json.get("feedback").asText());
            evaluation.setSuggestion(json.get("suggestion").asText());

            // Save evaluated answer
            InterviewAnswer answer = new InterviewAnswer();

            answer.setQuestionNumber(request.getQuestionNumber());
            answer.setQuestionText(questionText);
            answer.setCandidateAnswer(request.getAnswer());
            answer.setScore(evaluation.getScore());
            answer.setFeedback(evaluation.getFeedback());
            answer.setSuggestion(evaluation.getSuggestion());
            answer.setInterviewSession(session);

            long saveStartTime = System.currentTimeMillis();

            answerRepository.save(answer);

            System.out.println(
                    "Database save time: "
                            + (System.currentTimeMillis() - saveStartTime)
                            + " ms"
            );

            return evaluation;

        } catch (Exception e) {
            throw new RuntimeException(
                    "Answer evaluation failed: " + e.getMessage(), e
            );
        }
    }
}

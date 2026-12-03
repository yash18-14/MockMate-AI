package com.interview.interview;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class PracticeService {

    private final GeminiService geminiService;
    private final PracticeSessionRepository sessionRepository;
    private final PracticeAnswerRepository answerRepository;
    private final AppUserRepository appUserRepository;

    private final ObjectMapper mapper = new ObjectMapper();

    public PracticeService(
            GeminiService geminiService,
            PracticeSessionRepository sessionRepository,
            PracticeAnswerRepository answerRepository,
            AppUserRepository appUserRepository) {

        this.geminiService = geminiService;
        this.sessionRepository = sessionRepository;
        this.answerRepository = answerRepository;
        this.appUserRepository = appUserRepository;
    }

    private String getLoggedInEmail() {
        return SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();
    }

    // START PRACTICE
    public PracticeStartResponse startPractice(
            PracticeStartRequest request) {

        String email = getLoggedInEmail();

        if (request.getTopic() == null ||
                request.getTopic().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Practice topic is required"
            );
        }

        int totalQuestions = request.getTotalQuestions();

        if (totalQuestions < 1 || totalQuestions > 10) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Question count must be between 1 and 10"
            );
        }

        String difficulty = request.getDifficulty();

        if (difficulty == null || difficulty.isBlank()) {
            difficulty = "Medium";
        }

        AppUser user = appUserRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(
                        "User not found"
                ));

        String prompt =
                "Act as an expert interview preparation coach. " +
                        "Generate exactly " + totalQuestions +
                        " interview practice questions about: " +
                        request.getTopic() + ". " +
                        "Difficulty: " + difficulty + ". " +
                        "Questions must focus specifically on this topic. " +
                        "Include practical and conceptual questions. " +
                        "Do not provide answers or explanations. " +
                        "Return exactly " + totalQuestions +
                        " questions as a numbered list, one per line.";

        String aiResponse = geminiService.generateResponse(prompt);

        PracticeStartResponse response = new PracticeStartResponse();

        String[] lines = aiResponse.split("\\r?\\n");

        int questionNumber = 1;

        for (String line : lines) {

            line = line.trim();

            if (line.isEmpty()) {
                continue;
            }

            line = line.replaceFirst("^\\d+[.)]\\s*", "");

            if (line.isBlank()) {
                continue;
            }

            InterviewQuestion question = new InterviewQuestion();

            question.setQuestionNumber(questionNumber);
            question.setQuestionText(line);

            response.getQuestions().add(question);

            questionNumber++;

            if (questionNumber > totalQuestions) {
                break;
            }
        }

        if (response.getQuestions().size() != totalQuestions) {
            throw new RuntimeException(
                    "AI could not generate the required questions. Please try again."
            );
        }

        PracticeSession session = new PracticeSession();

        session.setTopic(request.getTopic().trim());
        session.setDifficulty(difficulty);
        session.setTotalQuestions(totalQuestions);
        session.setStatus("IN_PROGRESS");
        session.setUser(user);

        try {
            session.setQuestionsJson(
                    mapper.writeValueAsString(response.getQuestions())
            );
        } catch (Exception e) {
            throw new RuntimeException(
                    "Could not save practice questions", e
            );
        }

        sessionRepository.save(session);

        response.setSessionId(session.getId());
        response.setTopic(session.getTopic());
        response.setDifficulty(session.getDifficulty());
        response.setTotalQuestions(session.getTotalQuestions());

        return response;
    }

    // EVALUATE PRACTICE ANSWER
    public PracticeAnswerResponse evaluateAnswer(
            PracticeAnswerRequest request) {

        String email = getLoggedInEmail();

        PracticeSession session =
                sessionRepository.findByIdAndUserEmail(
                        request.getSessionId(),
                        email
                ).orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Practice session not found"
                ));

        if ("COMPLETED".equals(session.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Practice session is already completed"
            );
        }

        if (request.getAnswer() == null ||
                request.getAnswer().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Answer cannot be empty"
            );
        }

        int questionNumber = request.getQuestionNumber();

        if (questionNumber < 1 ||
                questionNumber > session.getTotalQuestions()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid question number"
            );
        }

        if (answerRepository.existsByPracticeSessionIdAndQuestionNumber(
                session.getId(),
                questionNumber)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This question has already been answered"
            );
        }

        String questionText;

        try {
            List<InterviewQuestion> questions =
                    mapper.readValue(
                            session.getQuestionsJson(),
                            mapper.getTypeFactory().constructCollectionType(
                                    List.class,
                                    InterviewQuestion.class
                            )
                    );

            questionText = questions.stream()
                    .filter(q -> q.getQuestionNumber() == questionNumber)
                    .map(InterviewQuestion::getQuestionText)
                    .findFirst()
                    .orElseThrow(() -> new RuntimeException(
                            "Question not found"
                    ));

        } catch (Exception e) {
            throw new RuntimeException(
                    "Could not retrieve practice question", e
            );
        }

        String prompt =
                "Act as a professional interview evaluator. " +
                        "Evaluate the candidate's answer based on correctness, " +
                        "clarity, technical accuracy and completeness. " +
                        "Practice topic: " + session.getTopic() + ". " +
                        "Question: " + questionText + ". " +
                        "Candidate answer: " + request.getAnswer() + ". " +
                        "Return ONLY valid JSON without Markdown. " +
                        "Use exactly these fields: " +
                        "{\"score\":7,\"feedback\":\"Detailed feedback\"," +
                        "\"suggestion\":\"Specific improvement suggestion\"}. " +
                        "Score must be an integer between 0 and 10.";

        String aiResponse = geminiService.generateResponse(prompt);

        try {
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
                        "Invalid AI evaluation response"
                );
            }

            int score = json.get("score").asInt();

            if (score < 0 || score > 10) {
                throw new IllegalArgumentException(
                        "Score must be between 0 and 10"
                );
            }

            PracticeAnswer answer = new PracticeAnswer();

            answer.setQuestionNumber(questionNumber);
            answer.setQuestionText(questionText);
            answer.setCandidateAnswer(request.getAnswer());
            answer.setScore(score);
            answer.setFeedback(json.get("feedback").asText());
            answer.setSuggestion(json.get("suggestion").asText());
            answer.setPracticeSession(session);

            answerRepository.save(answer);

            long answeredQuestions =
                    answerRepository
                            .findByPracticeSessionIdOrderByQuestionNumberAsc(
                                    session.getId()
                            ).size();

            if (answeredQuestions >= session.getTotalQuestions()) {
                session.setStatus("COMPLETED");
                sessionRepository.save(session);
            }

            PracticeAnswerResponse response =
                    new PracticeAnswerResponse();

            response.setQuestionNumber(questionNumber);
            response.setScore(score);
            response.setFeedback(answer.getFeedback());
            response.setSuggestion(answer.getSuggestion());

            return response;

        } catch (Exception e) {
            throw new RuntimeException(
                    "Practice answer evaluation failed: " +
                            e.getMessage(), e
            );
        }
    }

    public PracticeSummaryResponse getPracticeSummary(Long sessionId) {

        String email = getLoggedInEmail();

        PracticeSession session = sessionRepository
                .findByIdAndUserEmail(sessionId, email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Practice session not found"
                ));

        List<PracticeAnswer> savedAnswers =
                answerRepository.findByPracticeSessionIdOrderByQuestionNumberAsc(
                        sessionId
                );

        PracticeSummaryResponse response = new PracticeSummaryResponse();

        response.setSessionId(session.getId());
        response.setTopic(session.getTopic());
        response.setDifficulty(session.getDifficulty());
        response.setStatus(session.getStatus());
        response.setTotalQuestions(session.getTotalQuestions());
        response.setAnsweredQuestions(savedAnswers.size());

        double averageScore = savedAnswers.stream()
                .mapToInt(PracticeAnswer::getScore)
                .average()
                .orElse(0.0);

        response.setAverageScore(
                Math.round(averageScore * 100.0) / 100.0
        );

        List<PracticeSummaryResponse.AnswerResult> results =
                savedAnswers.stream().map(answer -> {

                    PracticeSummaryResponse.AnswerResult result =
                            new PracticeSummaryResponse.AnswerResult();

                    result.setQuestionNumber(answer.getQuestionNumber());
                    result.setQuestionText(answer.getQuestionText());
                    result.setCandidateAnswer(answer.getCandidateAnswer());
                    result.setScore(answer.getScore());
                    result.setFeedback(answer.getFeedback());
                    result.setSuggestion(answer.getSuggestion());

                    return result;

                }).toList();

        response.setAnswers(results);

        return response;
    }

}

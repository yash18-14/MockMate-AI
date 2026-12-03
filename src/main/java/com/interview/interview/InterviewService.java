
package com.interview.interview;

import org.springframework.stereotype.Service;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class InterviewService {

    private final GeminiService geminiService;
    private final InterviewSessionRepository sessionRepository;
    private final AppUserRepository appUserRepository;
    private final InterviewAnswerRepository answerRepository;

    private final ObjectMapper mapper = new ObjectMapper();

    public InterviewService(
            GeminiService geminiService,
            InterviewSessionRepository sessionRepository,
            AppUserRepository appUserRepository,
            InterviewAnswerRepository answerRepository) {

        this.geminiService = geminiService;
        this.sessionRepository = sessionRepository;
        this.appUserRepository = appUserRepository;
        this.answerRepository = answerRepository;
    }

    public InterviewResponse startInterview(InterviewRequest request) {

        InterviewResponse response = new InterviewResponse();

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        AppUser user = appUserRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        response.setRole(request.getRole());

        // Fetch previous questions of the logged-in user
        List<InterviewAnswer> previousAnswers =
                answerRepository.findByInterviewSessionUserEmail(email);

        String previousQuestions = previousAnswers.stream()
                .map(InterviewAnswer::getQuestionText)
                .filter(question -> question != null && !question.isBlank())
                .distinct()
                .limit(100)
                .collect(Collectors.joining("\n"));

        String prompt = buildQuestionPrompt(request, previousQuestions);

        String aiResponse = geminiService.generateResponse(prompt);

        String[] questions = aiResponse.split("\\r?\\n");

        int questionNumber = 1;

        for (String line : questions) {

            line = line.trim();

            if (line.isEmpty()) {
                continue;
            }

            line = line.replaceFirst("^\\d+[.)]\\s*", "");

            if (line.isBlank()) {
                continue;
            }

            response.getQuestions().add(
                    createQuestion(questionNumber, line)
            );

            questionNumber++;

            if (questionNumber > request.getTotalQuestions()) {
                break;
            }
        }

        System.out.println(aiResponse);

        if (response.getQuestions().isEmpty()) {
            throw new RuntimeException("AI could not generate interview questions.");
        }

        InterviewSession session = new InterviewSession();

        session.setRole(request.getRole());
        session.setInterviewType(request.getInterviewType());
        session.setExperienceLevel(
                String.valueOf(request.getExperienceYears())
        );
        session.setDifficulty(request.getDifficulty());
        session.setUser(user);
        session.setStatus("IN_PROGRESS");
        session.setTotalQuestions(request.getTotalQuestions());

        // Save original generated questions as JSON
        try {
            String questionsJson = mapper.writeValueAsString(
                    response.getQuestions()
            );

            session.setQuestionsJson(questionsJson);

        } catch (Exception e) {
            throw new RuntimeException(
                    "Could not save interview questions.", e
            );
        }

        sessionRepository.save(session);

        response.setSessionId(session.getId());

        return response;
    }

    public InterviewResumeResponse resumeInterview(Long sessionId) {

        String email = SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();

        InterviewSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Interview session not found"
                ));

        // Verify session ownership
        if (!session.getUser().getEmail().equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to access this interview"
            );
        }

        // Only IN_PROGRESS interviews can be resumed
        if (!"IN_PROGRESS".equals(session.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This interview is not in progress"
            );
        }

        if (session.getQuestionsJson() == null ||
                session.getQuestionsJson().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Questions are not available for this older interview"
            );
        }

        try {
            List<InterviewQuestion> questions =
                    mapper.readValue(
                            session.getQuestionsJson(),
                            mapper.getTypeFactory().constructCollectionType(
                                    List.class,
                                    InterviewQuestion.class
                            )
                    );

            List<InterviewAnswer> savedAnswers =
                    answerRepository.findByInterviewSessionId(sessionId);

            List<AnswerEvaluation> evaluations = savedAnswers.stream()
                    .map(savedAnswer -> {
                        AnswerEvaluation evaluation = new AnswerEvaluation();
                        evaluation.setQuestionNumber(
                                savedAnswer.getQuestionNumber()
                        );
                        evaluation.setScore(savedAnswer.getScore());
                        evaluation.setFeedback(savedAnswer.getFeedback());
                        evaluation.setSuggestion(savedAnswer.getSuggestion());
                        return evaluation;
                    })
                    .collect(Collectors.toList());

            InterviewResumeResponse response = new InterviewResumeResponse();

            response.setSessionId(session.getId());
            response.setRole(session.getRole());
            response.setInterviewType(session.getInterviewType());
            response.setDifficulty(session.getDifficulty());
            response.setTotalQuestions(session.getTotalQuestions());
            response.setQuestions(questions);
            response.setEvaluations(evaluations);

            return response;

        } catch (Exception e) {
            throw new RuntimeException(
                    "Could not restore interview session: " + e.getMessage(),
                    e
            );
        }
    }


    private InterviewQuestion createQuestion(int number, String text) {

        InterviewQuestion question = new InterviewQuestion();

        question.setQuestionNumber(number);
        question.setQuestionText(text);

        return question;
    }

    private String buildQuestionPrompt(
            InterviewRequest request,
            String previousQuestions) {

        return "Act as an experienced technical and HR interview expert. " +

                "Generate exactly " + request.getTotalQuestions() +
                " unique interview questions for the role of " +
                request.getRole() + ". " +

                "Interview type: " + request.getInterviewType() + ". " +
                "Candidate experience: " + request.getExperienceYears() + " years. " +
                "Difficulty: " + request.getDifficulty() + ". " +

                "IMPORTANT QUESTION GENERATION RULES: " +
                "1. Generate fresh and original questions for this interview. " +
                "2. Avoid repeating the same concepts in multiple questions. " +
                "3. Each question must test a different skill or practical situation. " +
                "4. Include practical, scenario-based and problem-solving questions. " +
                "5. Match every question to the candidate's role and difficulty. " +
                "6. Vary topics and wording across different interviews. " +
                "7. Do not include answers, explanations or headings. " +

                "PREVIOUS QUESTIONS ASKED TO THIS CANDIDATE: " +
                (previousQuestions.isBlank()
                        ? "No previous questions available."
                        : previousQuestions) +

                "IMPORTANT: Do not repeat any previous question listed above. " +
                "Avoid even questions that test substantially the same concept. " +

                "Return exactly " + request.getTotalQuestions() +
                " questions as a numbered list, one question per line.";
    }
}

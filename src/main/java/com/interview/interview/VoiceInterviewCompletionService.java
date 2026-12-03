package com.interview.interview;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@Service
public class VoiceInterviewCompletionService {

    private final GeminiService geminiService;
    private final EvaluationService evaluationService;
    private final InterviewSessionRepository sessionRepository;
    private final InterviewAnswerRepository answerRepository;

    private final ObjectMapper mapper = new ObjectMapper();

    public VoiceInterviewCompletionService(
            GeminiService geminiService,
            EvaluationService evaluationService,
            InterviewSessionRepository sessionRepository,
            InterviewAnswerRepository answerRepository) {

        this.geminiService = geminiService;
        this.evaluationService = evaluationService;
        this.sessionRepository = sessionRepository;
        this.answerRepository = answerRepository;
    }

    @Transactional
    public int completeVoiceInterview(
            VoiceInterviewCompletionRequest request) {

        InterviewSession session = sessionRepository
                .findById(request.getSessionId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Interview session not found"
                ));

        String email = SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();

        if (!session.getUser().getEmail().equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not authorized to access this interview"
            );
        }

        if ("COMPLETED".equals(session.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Interview is already completed"
            );
        }

        if (request.getTranscript() == null ||
                request.getTranscript().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Interview transcript is empty"
            );
        }

        // Prevent duplicate or partial re-evaluation.
        if (!answerRepository
                .findByInterviewSessionId(session.getId())
                .isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Answers already exist for this interview session"
            );
        }

        try {

            String transcriptJson =
                    mapper.writeValueAsString(request.getTranscript());

            String prompt = """
                    You are an expert professional interview conversation analyst.

                    Analyze the following REAL-TIME VOICE INTERVIEW transcript.

                    Your task is to extract meaningful interviewer questions
                    and match each question with the candidate's actual answer.

                    IMPORTANT ANALYSIS RULES:

                    1. Identify messages spoken by "AI Interviewer" as interviewer
                       messages and messages spoken by "You" as candidate messages.

                    2. Extract every meaningful interview question asked by
                       the interviewer.

                    3. Match each question with the candidate's corresponding
                       answer using the conversation order and context.

                    4. Include follow-up questions as separate questions
                       whenever the interviewer asks a new question.

                    5. A follow-up answer must be matched with its own
                       follow-up question, not with the original question.

                    6. If the interviewer asks multiple related questions
                       in one message, separate them only when they require
                       distinct answers.

                    7. Combine consecutive candidate transcript fragments
                       when they clearly belong to the same spoken answer.

                    8. Do not split one continuous answer into multiple
                       answers just because it contains multiple sentences.

                    9. Ignore greetings, introductions by the interviewer,
                       casual conversation and unrelated statements.

                    10. A candidate introduction can be included if the
                        interviewer explicitly asked for it.

                    11. Ignore questions that received no candidate answer.

                    12. Ignore incomplete or meaningless fragments that
                        cannot reasonably be understood as an answer.

                    13. Do not invent questions, answers, technical details
                        or candidate experiences.

                    14. Preserve the actual meaning of the candidate's
                        spoken answer. Do not improve or rewrite the answer
                        to make it sound technically correct.

                    15. If a candidate gives an incorrect answer, preserve
                        that incorrect answer. It will be evaluated separately.

                    16. Do not include AI responses as candidate answers.

                    17. Maintain the original conversation order.

                    18. Return only meaningful question-answer pairs.

                    OUTPUT REQUIREMENTS:

                    Return ONLY valid JSON.
                    Do not use Markdown code fences.
                    Do not add explanations before or after the JSON.

                    Use exactly this structure:

                    {
                      "answers": [
                        {
                          "questionText": "Actual interviewer question",
                          "answer": "Actual candidate answer"
                        }
                      ]
                    }

                    If no valid question-answer pairs exist, return:

                    {
                      "answers": []
                    }

                    VOICE INTERVIEW TRANSCRIPT:

                    """ + transcriptJson;

            String aiResponse = geminiService.generateResponse(prompt);

            if (aiResponse == null || aiResponse.isBlank()) {
                throw new IllegalStateException(
                        "AI returned an empty transcript analysis"
                );
            }

            // Remove Markdown fences and any text outside the JSON object.
            String cleanedResponse = aiResponse.trim();

            int jsonStart = cleanedResponse.indexOf('{');
            int jsonEnd = cleanedResponse.lastIndexOf('}');

            if (jsonStart == -1 || jsonEnd == -1 ||
                    jsonEnd <= jsonStart) {

                throw new IllegalStateException(
                        "AI returned an invalid JSON response"
                );
            }

            cleanedResponse = cleanedResponse.substring(
                    jsonStart,
                    jsonEnd + 1
            );

            JsonNode root = mapper.readTree(cleanedResponse);
            JsonNode answers = root.path("answers");

            if (!answers.isArray() || answers.size() == 0) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "No valid question-answer pairs found"
                );
            }

            // Validate and collect only meaningful pairs.
            List<String> validQuestions = new ArrayList<>();
            List<String> validAnswers = new ArrayList<>();

            for (JsonNode item : answers) {

                String questionText = item.path("questionText")
                        .asText("")
                        .trim();

                String candidateAnswer = item.path("answer")
                        .asText("")
                        .trim();

                if (questionText.isBlank() ||
                        candidateAnswer.isBlank()) {
                    continue;
                }

                if (questionText.length() < 3 ||
                        candidateAnswer.length() < 2) {
                    continue;
                }

                validQuestions.add(questionText);
                validAnswers.add(candidateAnswer);
            }

            if (validQuestions.isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "No meaningful question-answer pairs found"
                );
            }

            // Safety limit for unusually large AI responses.
            if (validQuestions.size() > 50) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Too many question-answer pairs in the transcript"
                );
            }

            // Save the actual number of valid voice interview questions.
            session.setTotalQuestions(validQuestions.size());
            sessionRepository.save(session);

            // Evaluate every valid question-answer pair.
            for (int i = 0; i < validQuestions.size(); i++) {

                AnswerRequest answerRequest = new AnswerRequest();

                answerRequest.setSessionId(session.getId());
                answerRequest.setQuestionNumber(i + 1);
                answerRequest.setQuestionText(validQuestions.get(i));
                answerRequest.setAnswer(validAnswers.get(i));

                evaluationService.evaluateAnswer(
                        answerRequest,
                        validQuestions.get(i)
                );
            }

            int savedAnswers = answerRepository
                    .findByInterviewSessionId(session.getId())
                    .size();

            if (savedAnswers != validQuestions.size()) {
                throw new IllegalStateException(
                        "Some voice interview answers could not be saved"
                );
            }

            session.setStatus("COMPLETED");
            sessionRepository.save(session);

            return savedAnswers;

        } catch (ResponseStatusException e) {
            throw e;

        } catch (Exception e) {

            throw new RuntimeException(
                    "Voice interview completion failed: " +
                            e.getMessage(),
                    e
            );
        }
    }
}

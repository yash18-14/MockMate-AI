package com.interview.interview;

import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/interview")
public class InterviewController {

    private final InterviewService interviewService;
    private final EvaluationService evaluationService;

    public InterviewController(
            InterviewService interviewService,
            EvaluationService evaluationService) {

        this.interviewService = interviewService;
        this.evaluationService = evaluationService;
    }

    @PostMapping("/start")
    public InterviewResponse startInterview(
            @Valid @RequestBody InterviewRequest request) {

        return interviewService.startInterview(request);
    }

    @PostMapping("/evaluate")
    public AnswerEvaluation evaluateAnswer(
            @Valid @RequestBody AnswerRequest request) {

        return evaluationService.evaluateAnswer(
                request,
                request.getQuestionText()
        );
    }

    // Resume an existing in-progress interview
    @GetMapping("/resume/{sessionId}")
    public InterviewResumeResponse resumeInterview(
            @PathVariable Long sessionId) {

        return interviewService.resumeInterview(sessionId);
    }
}

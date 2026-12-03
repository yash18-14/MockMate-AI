package com.interview.interview;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/interview/practice")
public class PracticeController {

    private final PracticeService practiceService;

    public PracticeController(PracticeService practiceService) {
        this.practiceService = practiceService;
    }

    @PostMapping("/start")
    public PracticeStartResponse startPractice(
            @RequestBody PracticeStartRequest request) {

        return practiceService.startPractice(request);
    }

    @PostMapping("/evaluate")
    public PracticeAnswerResponse evaluateAnswer(
            @RequestBody PracticeAnswerRequest request) {

        return practiceService.evaluateAnswer(request);
    }

    @GetMapping("/{sessionId}/summary")
    public PracticeSummaryResponse getPracticeSummary(
            @PathVariable Long sessionId) {

        return practiceService.getPracticeSummary(sessionId);
    }
}

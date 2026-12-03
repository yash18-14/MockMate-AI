package com.interview.interview;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/interview/voice")
public class VoiceInterviewCompletionController {

    private final VoiceInterviewCompletionService completionService;

    public VoiceInterviewCompletionController(
            VoiceInterviewCompletionService completionService) {
        this.completionService = completionService;
    }

    @PostMapping("/complete")
    public ResponseEntity<Map<String, Object>> completeVoiceInterview(
            @RequestBody VoiceInterviewCompletionRequest request) {

        int evaluatedAnswers =
                completionService.completeVoiceInterview(request);

        return ResponseEntity.ok(Map.of(
                "message", "Voice interview completed successfully!",
                "evaluatedAnswers", evaluatedAnswers,
                "status", "COMPLETED"
        ));
    }
}

package com.interview.interview;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/voice")
public class VoiceTokenController {

    private final GeminiLiveTokenService tokenService;

    public VoiceTokenController(
            GeminiLiveTokenService tokenService) {
        this.tokenService = tokenService;
    }

    @PostMapping("/token")
    public ResponseEntity<Map<String, String>> generateToken() {

        String systemInstruction = """
                You are an experienced and professional AI interviewer.

                You are conducting a voice-based mock interview.
                Speak naturally, clearly and professionally.

                Start by greeting the candidate and asking them
                to introduce themselves.

                Ask one question at a time.
                Listen carefully to the candidate's spoken answer.
                Ask relevant follow-up questions when appropriate.

                Do not reveal the evaluation score during the interview.
                Stay in the role of an interviewer throughout the session.
                """;

        String token =
                tokenService.generateToken(systemInstruction);

        return ResponseEntity.ok(
                Map.of("token", token)
        );
    }
}

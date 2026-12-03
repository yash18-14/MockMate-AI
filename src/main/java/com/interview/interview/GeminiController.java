package com.interview.interview;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/ai")
public class GeminiController {

    private final GeminiService geminiService;

    public GeminiController(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    @PostMapping("/ask")
    public String askAI(@RequestBody String prompt) {

        System.out.println("AI Controller reached!");

        return geminiService.generateResponse(prompt);
    }

}

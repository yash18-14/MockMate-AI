package com.interview.interview;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;

@RestController
@RequestMapping("/interview")
public class InterviewHistoryController {

    private final InterviewHistoryService historyService;

    public InterviewHistoryController(InterviewHistoryService historyService) {
        this.historyService = historyService;
    }

    @GetMapping("/history")
    public List<InterviewHistoryResponse> getHistory(){

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        return historyService.getUserHistory(email);
    }
}
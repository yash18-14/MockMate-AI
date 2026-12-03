package com.interview.interview;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/interview")
public class InterviewPerformanceController {

    private final InterviewPerformanceService performanceService;
    private final InterviewSessionRepository sessionRepository;

    public InterviewPerformanceController(
            InterviewPerformanceService performanceService,
            InterviewSessionRepository sessionRepository) {

        this.performanceService = performanceService;
        this.sessionRepository = sessionRepository;
    }


    @GetMapping("/{sessionId}/performance")
    public InterviewPerformanceResponse getPerformance(
            @PathVariable Long sessionId) {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        InterviewSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Interview not found"
                ));

        if (!session.getUser().getEmail().equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to access this interview session"
            );
        }

        return performanceService.getPerformance(sessionId);
    }

}

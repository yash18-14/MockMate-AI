package com.interview.interview;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

@RestController
@RequestMapping("/interview")
public class OverallPerformanceController {

    private final OverallPerformanceService performanceService;

    public OverallPerformanceController(
            OverallPerformanceService performanceService) {
        this.performanceService = performanceService;
    }

    @GetMapping("/overall-performance")
    public OverallPerformanceResponse getOverallPerformance() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        return performanceService.getOverallPerformance(email);
    }
}
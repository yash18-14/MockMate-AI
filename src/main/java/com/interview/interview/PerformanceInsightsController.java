package com.interview.interview;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

@RestController
@RequestMapping("/interview")
public class PerformanceInsightsController {

    private final PerformanceInsightsService insightsService;

    public PerformanceInsightsController(
            PerformanceInsightsService insightsService) {
        this.insightsService = insightsService;
    }

    @GetMapping("/performance-insights")
    public PerformanceInsightsResponse getInsights() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        return insightsService.getInsights(email);
    }
}

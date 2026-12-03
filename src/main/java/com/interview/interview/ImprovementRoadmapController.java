package com.interview.interview;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/interview")
public class ImprovementRoadmapController {

    private final ImprovementRoadmapService roadmapService;

    public ImprovementRoadmapController(
            ImprovementRoadmapService roadmapService) {
        this.roadmapService = roadmapService;
    }

    @GetMapping("/improvement-roadmap")
    public ImprovementRoadmapResponse getImprovementRoadmap() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        return roadmapService.generateRoadmap(email);
    }
}

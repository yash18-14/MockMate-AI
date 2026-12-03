package com.interview.interview;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/interview/improvement-roadmap")
public class ImprovementRoadmapProgressController {

    private final ImprovementRoadmapProgressService progressService;

    public ImprovementRoadmapProgressController(
            ImprovementRoadmapProgressService progressService) {
        this.progressService = progressService;
    }

    @PatchMapping("/tasks/{taskId}/status")
    public Map<String, Object> updateTaskStatus(
            @PathVariable Long taskId,
            @RequestBody Map<String, String> request) {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        String status = request.get("status");

        return progressService.updateTaskStatus(
                taskId,
                email,
                status
        );
    }
}

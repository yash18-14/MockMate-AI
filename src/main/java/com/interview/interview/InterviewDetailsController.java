package com.interview.interview;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/interview")
public class InterviewDetailsController {

    private final InterviewDetailsService detailsService;
    private final InterviewSessionRepository sessionRepository;

    public InterviewDetailsController(
            InterviewDetailsService detailsService,
            InterviewSessionRepository sessionRepository) {

        this.detailsService = detailsService;
        this.sessionRepository = sessionRepository;
    }


    @GetMapping("/{sessionId}/details")
    public List<InterviewAnswerResponse> getInterviewDetails(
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

        return detailsService.getInterviewDetails(sessionId);
    }

}

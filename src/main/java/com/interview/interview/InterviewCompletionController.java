package com.interview.interview;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/interview")
public class InterviewCompletionController {

    private final InterviewSessionRepository sessionRepository;
    private final InterviewAnswerRepository answerRepository;

    public InterviewCompletionController(
            InterviewSessionRepository sessionRepository,
            InterviewAnswerRepository answerRepository) {

        this.sessionRepository = sessionRepository;
        this.answerRepository = answerRepository;
    }

    @PatchMapping("/{sessionId}/complete")
    public String completeInterview(@PathVariable Long sessionId) {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        InterviewSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Interview session not found"
                ));

        // Ownership validation
        if (!session.getUser().getEmail().equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not authorized to complete this interview"
            );
        }

        // Already completed validation
        if ("COMPLETED".equals(session.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Interview is already completed"
            );
        }

        // Check evaluated answers
        List<InterviewAnswer> answers =
                answerRepository.findByInterviewSessionId(sessionId);

        if (answers.size() != session.getTotalQuestions()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Please evaluate all interview answers before completing. Evaluated: "
                            + answers.size()
                            + "/" + session.getTotalQuestions()
            );
        }

        // Complete interview
        session.setStatus("COMPLETED");
        sessionRepository.save(session);

        return "Interview completed successfully!";
    }
}

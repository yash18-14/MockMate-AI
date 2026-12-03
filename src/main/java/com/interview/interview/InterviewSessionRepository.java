package com.interview.interview;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;


public interface InterviewSessionRepository
        extends JpaRepository<InterviewSession, Long> {

    List<InterviewSession> findByUserEmail(String email);

}
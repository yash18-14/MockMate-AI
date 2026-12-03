package com.interview.interview;

import java.util.List;
import java.util.ArrayList;

public class InterviewResponse {

    private String role;
    private List<InterviewQuestion> questions = new ArrayList<>();
    private Long sessionId;

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public List<InterviewQuestion> getQuestions() {
        return questions;
    }

    public void setQuestions(List<InterviewQuestion> questions) {
        this.questions = questions;
    }
    public Long getSessionId() {
        return sessionId;
    }

    public void setSessionId(Long sessionId) {
        this.sessionId = sessionId;
    }
}
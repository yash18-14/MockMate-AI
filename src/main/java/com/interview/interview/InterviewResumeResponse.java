package com.interview.interview;

import java.util.List;

public class InterviewResumeResponse {

    private Long sessionId;
    private String role;
    private String interviewType;
    private String difficulty;
    private int totalQuestions;

    private List<InterviewQuestion> questions;
    private List<AnswerEvaluation> evaluations;

    public Long getSessionId() {
        return sessionId;
    }

    public void setSessionId(Long sessionId) {
        this.sessionId = sessionId;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getInterviewType() {
        return interviewType;
    }

    public void setInterviewType(String interviewType) {
        this.interviewType = interviewType;
    }

    public String getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }

    public int getTotalQuestions() {
        return totalQuestions;
    }

    public void setTotalQuestions(int totalQuestions) {
        this.totalQuestions = totalQuestions;
    }

    public List<InterviewQuestion> getQuestions() {
        return questions;
    }

    public void setQuestions(List<InterviewQuestion> questions) {
        this.questions = questions;
    }

    public List<AnswerEvaluation> getEvaluations() {
        return evaluations;
    }

    public void setEvaluations(List<AnswerEvaluation> evaluations) {
        this.evaluations = evaluations;
    }
}

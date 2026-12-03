package com.interview.interview;

import java.util.ArrayList;
import java.util.List;

public class PracticeSummaryResponse {

    private Long sessionId;
    private String topic;
    private String difficulty;
    private String status;
    private int totalQuestions;
    private int answeredQuestions;
    private double averageScore;
    private List<AnswerResult> answers = new ArrayList<>();

    public static class AnswerResult {

        private int questionNumber;
        private String questionText;
        private String candidateAnswer;
        private int score;
        private String feedback;
        private String suggestion;

        public int getQuestionNumber() {
            return questionNumber;
        }

        public void setQuestionNumber(int questionNumber) {
            this.questionNumber = questionNumber;
        }

        public String getQuestionText() {
            return questionText;
        }

        public void setQuestionText(String questionText) {
            this.questionText = questionText;
        }

        public String getCandidateAnswer() {
            return candidateAnswer;
        }

        public void setCandidateAnswer(String candidateAnswer) {
            this.candidateAnswer = candidateAnswer;
        }

        public int getScore() {
            return score;
        }

        public void setScore(int score) {
            this.score = score;
        }

        public String getFeedback() {
            return feedback;
        }

        public void setFeedback(String feedback) {
            this.feedback = feedback;
        }

        public String getSuggestion() {
            return suggestion;
        }

        public void setSuggestion(String suggestion) {
            this.suggestion = suggestion;
        }
    }

    public Long getSessionId() {
        return sessionId;
    }

    public void setSessionId(Long sessionId) {
        this.sessionId = sessionId;
    }

    public String getTopic() {
        return topic;
    }

    public void setTopic(String topic) {
        this.topic = topic;
    }

    public String getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public int getTotalQuestions() {
        return totalQuestions;
    }

    public void setTotalQuestions(int totalQuestions) {
        this.totalQuestions = totalQuestions;
    }

    public int getAnsweredQuestions() {
        return answeredQuestions;
    }

    public void setAnsweredQuestions(int answeredQuestions) {
        this.answeredQuestions = answeredQuestions;
    }

    public double getAverageScore() {
        return averageScore;
    }

    public void setAverageScore(double averageScore) {
        this.averageScore = averageScore;
    }

    public List<AnswerResult> getAnswers() {
        return answers;
    }

    public void setAnswers(List<AnswerResult> answers) {
        this.answers = answers;
    }
}

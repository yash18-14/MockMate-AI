package com.interview.interview;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;


public class AnswerRequest {

    @Min(value = 1, message = "Question number must be at least 1")
    private int questionNumber;

    @NotBlank(message = "Answer cannot be empty")
    private String answer;

    @NotBlank(message = "Question text cannot be empty")
    private String questionText;

    @NotNull(message = "Session ID is required")
    private Long sessionId;

    public int getQuestionNumber() {
        return questionNumber;
    }

    public void setQuestionNumber(int questionNumber) {
        this.questionNumber = questionNumber;
    }

    public String getAnswer() {
        return answer;
    }

    public void setAnswer(String answer) {
        this.answer = answer;
    }

    public String getQuestionText() {
        return questionText;
    }

    public void setQuestionText(String questionText) {
        this.questionText = questionText;
    }

    public Long getSessionId() {
        return sessionId;
    }

    public void setSessionId(Long sessionId) {
        this.sessionId = sessionId;
    }
}

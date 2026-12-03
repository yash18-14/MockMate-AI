
package com.interview.interview;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class InterviewRequest {

    @NotBlank(message = "Role cannot be empty")
    private String role;

    @NotBlank(message = "Interview type cannot be empty")
    @Size(max = 60, message = "Interview type cannot exceed 60 characters")
    private String interviewType;

    @Min(value = 0, message = "Experience cannot be negative")
    @Max(value = 50, message = "Maximum 50 years of experience allowed")
    private int experienceYears;

    @NotBlank(message = "Difficulty cannot be empty")
    @Pattern(
            regexp = "Easy|Medium|Hard",
            message = "Difficulty must be Easy, Medium or Hard"
    )
    private String difficulty;

    @Min(value = 1, message = "At least 1 question is required")
    @Max(value = 20, message = "Maximum 20 questions are allowed")
    private int totalQuestions;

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

    public int getExperienceYears() {
        return experienceYears;
    }

    public void setExperienceYears(int experienceYears) {
        this.experienceYears = experienceYears;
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
}

package com.interview.interview;

public class OverallPerformanceResponse {

    private int totalInterviews;
    private int totalQuestionsAttempted;
    private double overallAverageScore;
    private int highestScore;

    public int getTotalInterviews() {
        return totalInterviews;
    }

    public void setTotalInterviews(int totalInterviews) {
        this.totalInterviews = totalInterviews;
    }

    public int getTotalQuestionsAttempted() {
        return totalQuestionsAttempted;
    }

    public void setTotalQuestionsAttempted(int totalQuestionsAttempted) {
        this.totalQuestionsAttempted = totalQuestionsAttempted;
    }

    public double getOverallAverageScore() {
        return overallAverageScore;
    }

    public void setOverallAverageScore(double overallAverageScore) {
        this.overallAverageScore = overallAverageScore;
    }

    public int getHighestScore() {
        return highestScore;
    }

    public void setHighestScore(int highestScore) {
        this.highestScore = highestScore;
    }
}
package com.interview.interview;

import java.util.List;

public class ImprovementRoadmapResponse {

    private String overallAssessment;
    private List<RoadmapTask> tasks;

    public String getOverallAssessment() {
        return overallAssessment;
    }

    public void setOverallAssessment(String overallAssessment) {
        this.overallAssessment = overallAssessment;
    }

    public List<RoadmapTask> getTasks() {
        return tasks;
    }

    public void setTasks(List<RoadmapTask> tasks) {
        this.tasks = tasks;
    }

    public static class RoadmapTask {

        private Long id;
        private String topic;
        private String priority;
        private String reason;
        private String action;
        private List<String> practiceQuestions;
        private int estimatedDays;
        private String status;

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getTopic() {
            return topic;
        }

        public void setTopic(String topic) {
            this.topic = topic;
        }

        public String getPriority() {
            return priority;
        }

        public void setPriority(String priority) {
            this.priority = priority;
        }

        public String getReason() {
            return reason;
        }

        public void setReason(String reason) {
            this.reason = reason;
        }

        public String getAction() {
            return action;
        }

        public void setAction(String action) {
            this.action = action;
        }

        public List<String> getPracticeQuestions() {
            return practiceQuestions;
        }

        public void setPracticeQuestions(List<String> practiceQuestions) {
            this.practiceQuestions = practiceQuestions;
        }

        public int getEstimatedDays() {
            return estimatedDays;
        }

        public void setEstimatedDays(int estimatedDays) {
            this.estimatedDays = estimatedDays;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }
    }
}

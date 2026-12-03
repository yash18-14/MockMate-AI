package com.interview.interview;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "improvement_roadmap_task")
public class ImprovementRoadmapTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "roadmap_id", nullable = false)
    private ImprovementRoadmap roadmap;

    private String topic;
    private String priority;

    @Column(columnDefinition = "TEXT")
    private String reason;

    @Column(columnDefinition = "TEXT")
    private String action;

    private int estimatedDays;

    private String status = "PENDING";

    @ElementCollection
    @CollectionTable(
            name = "roadmap_practice_questions",
            joinColumns = @JoinColumn(name = "task_id")
    )
    @Column(name = "question", columnDefinition = "TEXT")
    private List<String> practiceQuestions = new ArrayList<>();

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public ImprovementRoadmap getRoadmap() {
        return roadmap;
    }

    public void setRoadmap(ImprovementRoadmap roadmap) {
        this.roadmap = roadmap;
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

    public List<String> getPracticeQuestions() {
        return practiceQuestions;
    }

    public void setPracticeQuestions(List<String> practiceQuestions) {
        this.practiceQuestions = practiceQuestions;
    }
}

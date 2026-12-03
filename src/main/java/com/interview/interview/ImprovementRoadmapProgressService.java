package com.interview.interview;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.Set;

@Service
public class ImprovementRoadmapProgressService {

    private final ImprovementRoadmapTaskRepository taskRepository;

    public ImprovementRoadmapProgressService(
            ImprovementRoadmapTaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @Transactional
    public Map<String, Object> updateTaskStatus(
            Long taskId,
            String email,
            String status) {

        Set<String> allowedStatuses = Set.of(
                "PENDING",
                "IN_PROGRESS",
                "COMPLETED"
        );

        if (status == null ||
                !allowedStatuses.contains(status)) {
            throw new IllegalArgumentException(
                    "Invalid task status."
            );
        }

        ImprovementRoadmapTask task =
                taskRepository
                        .findByIdAndRoadmapUserEmail(taskId, email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Roadmap task not found."
                                )
                        );

        task.setStatus(status);

        taskRepository.save(task);

        return Map.of(
                "message", "Task progress updated successfully.",
                "taskId", task.getId(),
                "status", task.getStatus()
        );
    }
}

package com.interview.interview;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ImprovementRoadmapTaskRepository
        extends JpaRepository<ImprovementRoadmapTask, Long> {

    Optional<ImprovementRoadmapTask> findByIdAndRoadmapUserEmail(
            Long id,
            String email
    );
}

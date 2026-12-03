package com.interview.interview;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ImprovementRoadmapRepository
        extends JpaRepository<ImprovementRoadmap, Long> {

    Optional<ImprovementRoadmap> findByUserEmail(String email);
}

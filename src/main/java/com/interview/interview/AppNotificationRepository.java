package com.interview.interview;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AppNotificationRepository
        extends JpaRepository<AppNotification, Long> {

    List<AppNotification> findByUserOrderByCreatedAtDesc(AppUser user);
}

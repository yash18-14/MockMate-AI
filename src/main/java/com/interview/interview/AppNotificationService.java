package com.interview.interview;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AppNotificationService {

    private final AppNotificationRepository notificationRepository;

    public AppNotificationService(
            AppNotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public List<AppNotification> getNotifications(AppUser user) {
        return notificationRepository
                .findByUserOrderByCreatedAtDesc(user);
    }

    public AppNotification createNotification(
            AppUser user,
            String title,
            String message,
            String icon) {

        AppNotification notification = new AppNotification();

        notification.setUser(user);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setIcon(icon);

        return notificationRepository.save(notification);
    }

    public void markAsRead(Long notificationId, AppUser user) {

        AppNotification notification = notificationRepository
                .findById(notificationId)
                .orElseThrow(() ->
                        new RuntimeException("Notification not found"));

        if (!notification.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized notification access");
        }

        notification.setRead(true);
        notificationRepository.save(notification);
    }
}

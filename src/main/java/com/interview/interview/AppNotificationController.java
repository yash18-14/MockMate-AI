package com.interview.interview;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/notifications")
public class AppNotificationController {

    private final AppNotificationService notificationService;
    private final AppUserRepository userRepository;

    public AppNotificationController(
            AppNotificationService notificationService,
            AppUserRepository userRepository) {

        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }

    private AppUser getLoggedInUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    // Convert notification into secure response
    private Map<String, Object> notificationResponse(
            AppNotification notification) {

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("id", notification.getId());
        response.put("title", notification.getTitle());
        response.put("message", notification.getMessage());
        response.put("icon", notification.getIcon());
        response.put("read", notification.isRead());
        response.put("createdAt", notification.getCreatedAt());

        return response;
    }

    // Get all notifications
    @GetMapping
    public List<Map<String, Object>> getNotifications() {

        AppUser user = getLoggedInUser();

        return notificationService.getNotifications(user)
                .stream()
                .map(this::notificationResponse)
                .collect(Collectors.toList());
    }

    // Create notification
    @PostMapping
    public Map<String, Object> createNotification(
            @RequestBody AppNotification notification) {

        AppUser user = getLoggedInUser();

        AppNotification saved = notificationService.createNotification(
                user,
                notification.getTitle(),
                notification.getMessage(),
                notification.getIcon()
        );

        return notificationResponse(saved);
    }

    // Mark notification as read
    @PutMapping("/{id}/read")
    public String markAsRead(@PathVariable Long id) {

        AppUser user = getLoggedInUser();

        notificationService.markAsRead(id, user);

        return "Notification marked as read";
    }
}

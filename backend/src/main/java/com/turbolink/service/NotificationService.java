package com.turbolink.service;

import com.turbolink.entity.Notification;
import com.turbolink.entity.User;
import com.turbolink.repository.NotificationRepository;
import com.turbolink.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {
    
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    public void createNotification(String title, String message) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !auth.getPrincipal().equals("anonymousUser")) {
            String email = auth.getName();
            userRepository.findByEmail(email).ifPresent(user -> {
                createNotificationForUser(user, title, message);
            });
        }
    }

    public void createNotificationForUser(User user, String title, String message) {
        if (user != null) {
            Notification notif = new Notification();
            notif.setUser(user);
            notif.setTitle(title);
            notif.setMessage(message);
            notificationRepository.save(notif);
        }
    }

    public void createNotificationForAdmins(String title, String message) {
        List<User> admins = userRepository.findByRole(User.Role.admin);
        for (User admin : admins) {
            createNotificationForUser(admin, title, message);
        }
    }

    public List<Notification> getUserNotifications(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public Notification markAsRead(Long id) {
        Notification notif = notificationRepository.findById(id).orElseThrow();
        notif.setIsRead(true);
        return notificationRepository.save(notif);
    }
}

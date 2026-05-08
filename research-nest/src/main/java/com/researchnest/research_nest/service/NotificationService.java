package com.researchnest.research_nest.service;

import com.researchnest.research_nest.model.Notification;
import com.researchnest.research_nest.model.User;
import com.researchnest.research_nest.repository.NotificationRepository;
import com.researchnest.research_nest.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    /** Send a notification to a single user by email. */
    @Transactional
    public void send(String recipientEmail, String message, String linkUrl) {
        User user = userRepository.findByEmail(recipientEmail).orElse(null);
        if (user == null) return;
        Notification n = Notification.builder()
                .recipient(user)
                .message(message)
                .linkUrl(linkUrl)
                .build();
        notificationRepository.save(n);
    }

    /** Send to all admins. */
    @Transactional
    public void notifyAllAdmins(String message, String linkUrl) {
        userRepository.findAll().stream()
                .filter(u -> u.getRole() == User.Role.ADMIN && u.getIsActive())
                .forEach(admin -> {
                    Notification n = Notification.builder()
                            .recipient(admin)
                            .message(message)
                            .linkUrl(linkUrl)
                            .build();
                    notificationRepository.save(n);
                });
    }

    public List<Map<String, Object>> getForUser(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return notificationRepository
                .findByRecipientOrderByCreatedAtDesc(user)
                .stream()
                .map(n -> {

                    Map<String, Object> map = new java.util.HashMap<>();

                    map.put("id", n.getId());

                    map.put("message", n.getMessage());

                    map.put(
                            "linkUrl",
                            n.getLinkUrl() != null
                                    ? n.getLinkUrl()
                                    : ""
                    );

                    map.put("isRead", n.getIsRead());

                    map.put(
                            "createdAt",
                            n.getCreatedAt().toString()
                    );

                    return map;
                })
                .collect(Collectors.toList());
    }

    @Transactional
    public void markRead(Long id) {
        notificationRepository.findById(id).ifPresent(n -> {
            n.setIsRead(true);
            notificationRepository.save(n);
        });
    }

    @Transactional
    public void markAllRead(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        notificationRepository.markAllReadForUser(user);
    }
}
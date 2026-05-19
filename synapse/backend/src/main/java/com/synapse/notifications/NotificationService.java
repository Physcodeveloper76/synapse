package com.synapse.notifications;

import com.synapse.reminders.ReminderEntity;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

/**
 * Sends individual notifications per channel.
 * Email and SMS are stubbed — integrate JavaMailSender / Twilio as needed.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final ReminderNotificationRepository notificationRepository;
    private final JavaMailSender mailSender;

    @Transactional
    public void sendInAppNotification(ReminderEntity reminder, String message) {
        log.info("[IN-APP] → user={} reminder={} | {}",
                reminder.getOwner().getId(), reminder.getId(), message);

        ReminderNotificationEntity record = ReminderNotificationEntity.builder()
                .reminder(reminder)
                .channel("in_app")
                .sentAt(Instant.now())
                .status("sent")
                .build();
        notificationRepository.save(record);

        // In a real app: push via WebSocket (STOMP/SockJS) or SSE to the user's browser session
    }

    @Transactional
    public void sendEmailNotification(ReminderEntity reminder, String toEmail, String subject, String body) {
        ReminderNotificationEntity record = ReminderNotificationEntity.builder()
                .reminder(reminder)
                .channel("email")
                .sentAt(Instant.now())
                .status("pending")
                .build();
        record = notificationRepository.save(record);

        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setTo(toEmail);
            msg.setSubject(subject);
            msg.setText(body);
            mailSender.send(msg);
            record.setStatus("sent");
            log.info("[EMAIL] sent to {} for reminder {}", toEmail, reminder.getId());
        } catch (Exception e) {
            record.setStatus("failed");
            log.error("[EMAIL] failed for reminder {}: {}", reminder.getId(), e.getMessage());
        }
        notificationRepository.save(record);
    }

    @Transactional
    public void sendSmsNotification(ReminderEntity reminder, String toPhone, String message) {
        // Stub — integrate Twilio SDK here
        log.info("[SMS] STUB → phone={} | {}", toPhone, message);

        ReminderNotificationEntity record = ReminderNotificationEntity.builder()
                .reminder(reminder)
                .channel("sms")
                .sentAt(Instant.now())
                .status("pending") // stays pending until Twilio is configured
                .build();
        notificationRepository.save(record);
    }
}

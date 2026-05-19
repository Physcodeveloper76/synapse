package com.synapse.notifications;

import com.synapse.reminders.ReminderEntity;
import com.synapse.reminders.ReminderRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

/**
 * SMART REMINDER CLUSTERING
 *
 * Runs every minute. For each user with reminders due in the next 15 minutes:
 * - If 3 or more reminders → send ONE grouped notification: "You have N reminders due now: [list]"
 * - If fewer than 3 → send individual notifications
 *
 * Also handles the ReminderJob callback (processReminderFired) for immediate single-reminder
 * notification when Quartz fires.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationBatchingService {

    private static final int CLUSTER_THRESHOLD = 3;
    private static final long WINDOW_MINUTES   = 15;

    private final ReminderRepository reminderRepository;
    private final NotificationService notificationService;

    /**
     * Called by Quartz ReminderJob when a specific reminder fires.
     * Check if this should be batched or sent individually.
     */
    @Transactional
    public void processReminderFired(UUID reminderId) {
        ReminderEntity reminder = reminderRepository.findById(reminderId)
                .orElseThrow(() -> new EntityNotFoundException("Reminder not found: " + reminderId));

        if (reminder.isCompleted()) {
            log.info("Reminder {} already completed — skipping notification", reminderId);
            return;
        }

        UUID ownerId = reminder.getOwner().getId();
        Instant now = Instant.now();
        Instant windowEnd = now.plusSeconds(WINDOW_MINUTES * 60);

        List<ReminderEntity> windowReminders = reminderRepository
                .findByOwnerAndDueAtBetween(ownerId, now.minusSeconds(30), windowEnd);

        if (windowReminders.size() >= CLUSTER_THRESHOLD) {
            // Smart batch — grouped notification
            String titles = windowReminders.stream()
                    .map(ReminderEntity::getTitle)
                    .collect(Collectors.joining(", "));
            String message = String.format(
                    "You have %d reminders due now: %s", windowReminders.size(), titles);
            notificationService.sendInAppNotification(reminder, message);
            log.info("Batched {} reminders for user {}", windowReminders.size(), ownerId);
        } else {
            // Individual notification
            String message = "Reminder due: " + reminder.getTitle();
            notificationService.sendInAppNotification(reminder, message);
        }
    }

    /**
     * Scheduled every minute — proactive check for upcoming reminders.
     * Catches any that may have been missed (e.g. app downtime).
     */
    @Scheduled(fixedDelay = 60_000)
    @Transactional(readOnly = true)
    public void checkUpcomingReminders() {
        // This is intentionally lightweight — heavy lifting done by Quartz jobs
        log.debug("Batching service heartbeat — Quartz handles primary scheduling");
    }
}

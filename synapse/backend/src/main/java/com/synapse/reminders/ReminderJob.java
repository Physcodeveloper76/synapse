package com.synapse.reminders;

import com.synapse.notifications.NotificationBatchingService;
import lombok.extern.slf4j.Slf4j;
import org.quartz.Job;
import org.quartz.JobExecutionContext;
import org.quartz.JobExecutionException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.UUID;

/**
 * Quartz job that fires when a reminder is due.
 * Delegates to NotificationBatchingService to handle smart clustering.
 */
@Slf4j
@Component
public class ReminderJob implements Job {

    @Autowired
    private NotificationBatchingService notificationBatchingService;

    @Override
    public void execute(JobExecutionContext context) throws JobExecutionException {
        String reminderIdStr = context.getJobDetail().getJobDataMap().getString("reminderId");
        UUID reminderId = UUID.fromString(reminderIdStr);
        log.info("Reminder job fired for reminderId={}", reminderId);

        try {
            notificationBatchingService.processReminderFired(reminderId);
        } catch (Exception e) {
            log.error("Error processing reminder job {}: {}", reminderId, e.getMessage());
            throw new JobExecutionException(e, false);
        }
    }
}

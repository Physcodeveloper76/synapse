package com.synapse.reminders;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.quartz.*;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Date;
import java.util.UUID;

/**
 * Helper to schedule, reschedule, or delete Quartz jobs for reminders.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class QuartzJobConfig {

    private final Scheduler scheduler;

    private static final String GROUP = "reminders";

    public void scheduleReminderJob(UUID reminderId, Instant dueAt) {
        try {
            JobKey jobKey = JobKey.jobKey(reminderId.toString(), GROUP);

            // Remove existing job if present
            if (scheduler.checkExists(jobKey)) {
                scheduler.deleteJob(jobKey);
            }

            JobDetail job = JobBuilder.newJob(ReminderJob.class)
                    .withIdentity(jobKey)
                    .usingJobData("reminderId", reminderId.toString())
                    .storeDurably(false)
                    .build();

            Trigger trigger = TriggerBuilder.newTrigger()
                    .withIdentity(TriggerKey.triggerKey(reminderId.toString(), GROUP))
                    .startAt(Date.from(dueAt))
                    .withSchedule(SimpleScheduleBuilder.simpleSchedule().withMisfireHandlingInstructionFireNow())
                    .build();

            scheduler.scheduleJob(job, trigger);
            log.info("Scheduled reminder job {} at {}", reminderId, dueAt);

        } catch (SchedulerException e) {
            log.error("Failed to schedule reminder job {}: {}", reminderId, e.getMessage());
            throw new RuntimeException("Failed to schedule reminder", e);
        }
    }

    public void deleteReminderJob(UUID reminderId) {
        try {
            JobKey jobKey = JobKey.jobKey(reminderId.toString(), GROUP);
            if (scheduler.checkExists(jobKey)) {
                scheduler.deleteJob(jobKey);
                log.info("Deleted reminder job {}", reminderId);
            }
        } catch (SchedulerException e) {
            log.warn("Failed to delete reminder job {}: {}", reminderId, e.getMessage());
        }
    }
}

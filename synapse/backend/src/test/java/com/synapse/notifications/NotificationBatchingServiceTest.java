package com.synapse.notifications;

import com.synapse.auth.UserEntity;
import com.synapse.reminders.ReminderEntity;
import com.synapse.reminders.ReminderRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NotificationBatchingServiceTest {

    @Mock private ReminderRepository reminderRepository;
    @Mock private NotificationService notificationService;

    @InjectMocks
    private NotificationBatchingService batchingService;

    @Test
    void processReminderFired_lessThanThreshold_sendsIndividual() {
        UUID reminderId = UUID.randomUUID();
        UUID ownerId = UUID.randomUUID();
        UserEntity owner = UserEntity.builder().id(ownerId).build();
        ReminderEntity reminder = ReminderEntity.builder()
                .id(reminderId).title("Daily standup").owner(owner).isCompleted(false).build();

        when(reminderRepository.findById(reminderId)).thenReturn(Optional.of(reminder));
        when(reminderRepository.findByOwnerAndDueAtBetween(eq(ownerId), any(), any()))
                .thenReturn(List.of(reminder)); // only 1 — below threshold

        batchingService.processReminderFired(reminderId);

        verify(notificationService).sendInAppNotification(eq(reminder), contains("Reminder due: Daily standup"));
    }

    @Test
    void processReminderFired_threeOrMore_sendsBatchedNotification() {
        UUID reminderId = UUID.randomUUID();
        UUID ownerId = UUID.randomUUID();
        UserEntity owner = UserEntity.builder().id(ownerId).build();
        ReminderEntity r1 = ReminderEntity.builder().id(reminderId).title("A").owner(owner).isCompleted(false).build();
        ReminderEntity r2 = ReminderEntity.builder().id(UUID.randomUUID()).title("B").owner(owner).isCompleted(false).build();
        ReminderEntity r3 = ReminderEntity.builder().id(UUID.randomUUID()).title("C").owner(owner).isCompleted(false).build();

        when(reminderRepository.findById(reminderId)).thenReturn(Optional.of(r1));
        when(reminderRepository.findByOwnerAndDueAtBetween(eq(ownerId), any(), any()))
                .thenReturn(List.of(r1, r2, r3));

        batchingService.processReminderFired(reminderId);

        verify(notificationService).sendInAppNotification(eq(r1), contains("You have 3 reminders due now"));
    }

    @Test
    void processReminderFired_alreadyCompleted_skipsNotification() {
        UUID reminderId = UUID.randomUUID();
        UserEntity owner = UserEntity.builder().id(UUID.randomUUID()).build();
        ReminderEntity reminder = ReminderEntity.builder()
                .id(reminderId).owner(owner).isCompleted(true).build();

        when(reminderRepository.findById(reminderId)).thenReturn(Optional.of(reminder));

        batchingService.processReminderFired(reminderId);

        verifyNoInteractions(notificationService);
    }
}

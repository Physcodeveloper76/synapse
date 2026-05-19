package com.synapse.reminders;

import com.synapse.activity.ActivityFeedService;
import com.synapse.auth.UserEntity;
import com.synapse.auth.UserRepository;
import com.synapse.groups.GroupMemberRepository;
import com.synapse.reminders.dto.CreateReminderRequest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReminderServiceTest {

    @Mock private ReminderRepository reminderRepository;
    @Mock private UserRepository userRepository;
    @Mock private GroupMemberRepository groupMemberRepository;
    @Mock private QuartzJobConfig quartzJobConfig;
    @Mock private ActivityFeedService activityFeedService;

    @InjectMocks
    private ReminderService reminderService;

    @Test
    void createReminder_schedulesQuartzJob() {
        UUID userId = UUID.randomUUID();
        UserEntity owner = UserEntity.builder().id(userId).email("u@u.com").build();
        Instant due = Instant.now().plusSeconds(3600);
        when(userRepository.findById(userId)).thenReturn(Optional.of(owner));

        ReminderEntity saved = ReminderEntity.builder()
                .id(UUID.randomUUID()).title("Test").owner(owner).dueAt(due).isCompleted(false).build();
        when(reminderRepository.save(any())).thenReturn(saved);

        reminderService.createReminder(
                new CreateReminderRequest("Test", null, due, null, null, null, null), userId);

        verify(quartzJobConfig).scheduleReminderJob(saved.getId(), due);
    }

    @Test
    void completeReminder_withChain_activatesNextReminder() {
        UUID userId = UUID.randomUUID();
        UUID reminderId = UUID.randomUUID();
        UUID nextId = UUID.randomUUID();
        UserEntity owner = UserEntity.builder().id(userId).build();

        ReminderEntity nextReminder = ReminderEntity.builder()
                .id(nextId).isCompleted(false).dueAt(Instant.now().plusSeconds(7200)).build();
        ReminderEntity reminder = ReminderEntity.builder()
                .id(reminderId).owner(owner).isCompleted(false)
                .chainNextReminder(nextReminder)
                .dueAt(Instant.now()).build();

        when(reminderRepository.findById(reminderId)).thenReturn(Optional.of(reminder));
        when(reminderRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        reminderService.completeReminder(reminderId, userId);

        assertTrue(reminder.isCompleted());
        verify(quartzJobConfig).scheduleReminderJob(eq(nextId), any(Instant.class));
    }

    @Test
    void completeReminder_alreadyCompleted_throwsIllegalState() {
        UUID userId = UUID.randomUUID();
        UUID reminderId = UUID.randomUUID();
        UserEntity owner = UserEntity.builder().id(userId).build();
        ReminderEntity reminder = ReminderEntity.builder()
                .id(reminderId).owner(owner).isCompleted(true).build();

        when(reminderRepository.findById(reminderId)).thenReturn(Optional.of(reminder));

        assertThrows(IllegalStateException.class,
                () -> reminderService.completeReminder(reminderId, userId));
    }
}

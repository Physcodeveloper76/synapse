package com.synapse.reminders;

import com.synapse.activity.ActivityFeedService;
import com.synapse.auth.UserEntity;
import com.synapse.auth.UserRepository;
import com.synapse.groups.GroupEntity;
import com.synapse.groups.GroupMemberRepository;
import com.synapse.notes.NoteEntity;
import com.synapse.reminders.dto.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReminderService {

    private final ReminderRepository reminderRepository;
    private final UserRepository userRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final QuartzJobConfig quartzJobConfig;
    private final ActivityFeedService activityFeedService;

    @Transactional(readOnly = true)
    public List<ReminderResponse> getUserReminders(UUID userId) {
        return reminderRepository.findAllAccessibleByUser(userId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ReminderResponse> getGroupReminders(UUID groupId, UUID userId) {
        assertGroupMembership(groupId, userId);
        return reminderRepository.findByGroup_IdAndIsCompletedFalseOrderByDueAtAsc(groupId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public ReminderResponse createReminder(CreateReminderRequest request, UUID userId) {
        UserEntity owner = findUserOrThrow(userId);

        GroupEntity group = null;
        if (request.groupId() != null) {
            assertGroupMembership(request.groupId(), userId);
            assertGroupEditAccess(request.groupId(), userId);
            group = new GroupEntity();
            group.setId(request.groupId());
        }

        NoteEntity linkedNote = null;
        if (request.linkedNoteId() != null) {
            linkedNote = new NoteEntity();
            linkedNote.setId(request.linkedNoteId());
        }

        ReminderEntity chainNext = null;
        if (request.chainNextReminderId() != null) {
            chainNext = reminderRepository.findById(request.chainNextReminderId())
                    .orElseThrow(() -> new EntityNotFoundException(
                            "Chain reminder not found: " + request.chainNextReminderId()));
        }

        ReminderEntity reminder = ReminderEntity.builder()
                .title(request.title())
                .description(request.description())
                .owner(owner)
                .group(group)
                .linkedNote(linkedNote)
                .dueAt(request.dueAt())
                .recurrenceRule(request.recurrenceRule())
                .chainNextReminder(chainNext)
                .isCompleted(false)
                .build();

        reminder = reminderRepository.save(reminder);
        quartzJobConfig.scheduleReminderJob(reminder.getId(), reminder.getDueAt());

        return toResponse(reminder);
    }

    @Transactional
    public ReminderResponse updateReminder(UUID id, UpdateReminderRequest request, UUID userId) {
        ReminderEntity reminder = findReminderOrThrow(id);
        assertWriteAccess(reminder, userId);

        if (request.title()               != null) reminder.setTitle(request.title());
        if (request.description()         != null) reminder.setDescription(request.description());
        if (request.recurrenceRule()      != null) reminder.setRecurrenceRule(request.recurrenceRule());

        if (request.dueAt() != null) {
            reminder.setDueAt(request.dueAt());
            // Reschedule
            quartzJobConfig.scheduleReminderJob(reminder.getId(), reminder.getDueAt());
        }

        if (request.chainNextReminderId() != null) {
            ReminderEntity chainNext = reminderRepository.findById(request.chainNextReminderId())
                    .orElseThrow(() -> new EntityNotFoundException("Chain reminder not found"));
            reminder.setChainNextReminder(chainNext);
        }

        return toResponse(reminderRepository.save(reminder));
    }

    @Transactional
    public void deleteReminder(UUID id, UUID userId) {
        ReminderEntity reminder = findReminderOrThrow(id);
        assertWriteAccess(reminder, userId);
        quartzJobConfig.deleteReminderJob(id);
        reminder.setCompleted(true);  // soft delete — mark completed
        reminderRepository.save(reminder);
    }

    /**
     * Mark a reminder complete. If a chain_next_reminder_id is set,
     * activate the next reminder by scheduling it now.
     */
    @Transactional
    public ReminderResponse completeReminder(UUID id, UUID userId) {
        ReminderEntity reminder = findReminderOrThrow(id);
        assertWriteAccess(reminder, userId);

        if (reminder.isCompleted()) {
            throw new IllegalStateException("Reminder is already completed");
        }

        reminder.setCompleted(true);
        reminder.setCompletedAt(Instant.now());
        reminderRepository.save(reminder);

        // Log activity
        if (reminder.getGroup() != null) {
            activityFeedService.logActivity(
                    reminder.getGroup().getId(), userId, "reminder_completed",
                    reminder.getId(), "reminder");
        }

        // REMINDER CHAINING — activate next reminder
        if (reminder.getChainNextReminder() != null) {
            ReminderEntity nextReminder = reminder.getChainNextReminder();
            if (!nextReminder.isCompleted()) {
                // Schedule next reminder due now (immediate activation)
                Instant activationTime = Instant.now().plusSeconds(30);
                nextReminder.setDueAt(activationTime);
                reminderRepository.save(nextReminder);
                quartzJobConfig.scheduleReminderJob(nextReminder.getId(), activationTime);
            }
        }

        return toResponse(reminder);
    }

    // --- Access helpers ---

    private void assertGroupMembership(UUID groupId, UUID userId) {
        if (!groupMemberRepository.existsByGroup_IdAndUser_Id(groupId, userId)) {
            throw new AccessDeniedException("You are not a member of this group");
        }
    }

    private void assertGroupEditAccess(UUID groupId, UUID userId) {
        String role = groupMemberRepository.findRoleByGroupIdAndUserId(groupId, userId)
                .orElseThrow(() -> new AccessDeniedException("Not a group member"));
        if ("viewer".equals(role)) {
            throw new AccessDeniedException("Viewers cannot create reminders");
        }
    }

    private void assertWriteAccess(ReminderEntity reminder, UUID userId) {
        boolean isOwner = reminder.getOwner().getId().equals(userId);
        if (isOwner) return;

        if (reminder.getGroup() != null) {
            String role = groupMemberRepository
                    .findRoleByGroupIdAndUserId(reminder.getGroup().getId(), userId)
                    .orElseThrow(() -> new AccessDeniedException("Not a group member"));
            if ("viewer".equals(role)) {
                throw new AccessDeniedException("Viewers cannot modify reminders");
            }
        } else {
            throw new AccessDeniedException("You do not have write access to this reminder");
        }
    }

    private ReminderEntity findReminderOrThrow(UUID id) {
        return reminderRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Reminder not found: " + id));
    }

    private UserEntity findUserOrThrow(UUID id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + id));
    }

    ReminderResponse toResponse(ReminderEntity r) {
        return new ReminderResponse(
                r.getId(), r.getTitle(), r.getDescription(),
                r.getOwner().getId(),
                r.getGroup()       != null ? r.getGroup().getId()            : null,
                r.getLinkedNote()  != null ? r.getLinkedNote().getId()       : null,
                r.getDueAt(), r.getRecurrenceRule(),
                r.isCompleted(), r.getCompletedAt(),
                r.getChainNextReminder() != null ? r.getChainNextReminder().getId() : null,
                r.getCreatedAt()
        );
    }
}

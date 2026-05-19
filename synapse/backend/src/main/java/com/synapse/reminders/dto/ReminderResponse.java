package com.synapse.reminders.dto;

import java.time.Instant;
import java.util.UUID;

public record ReminderResponse(
        UUID id,
        String title,
        String description,
        UUID ownerId,
        UUID groupId,
        UUID linkedNoteId,
        Instant dueAt,
        String recurrenceRule,
        boolean isCompleted,
        Instant completedAt,
        UUID chainNextReminderId,
        Instant createdAt
) {}

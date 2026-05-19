package com.synapse.reminders.dto;

import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public record UpdateReminderRequest(
        @Size(max = 255) String title,
        @Size(max = 1000) String description,
        Instant dueAt,
        String recurrenceRule,
        UUID chainNextReminderId
) {}

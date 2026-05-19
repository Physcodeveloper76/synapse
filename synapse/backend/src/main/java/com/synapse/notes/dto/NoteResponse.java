package com.synapse.notes.dto;

import com.synapse.notes.NoteEntity.EnergyTag;

import java.time.Instant;
import java.util.UUID;

public record NoteResponse(
        UUID id,
        String title,
        String content,
        UUID ownerId,
        String ownerDisplayName,
        UUID groupId,
        boolean isPinned,
        boolean isArchived,
        EnergyTag energyTag,
        Instant createdAt,
        Instant updatedAt
) {}

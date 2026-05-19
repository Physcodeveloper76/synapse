package com.synapse.notes.dto;

import java.time.Instant;
import java.util.UUID;

public record NoteVersionResponse(
        UUID id,
        UUID noteId,
        UUID changedById,
        String changedByDisplayName,
        String contentSnapshot,
        Instant changedAt
) {}

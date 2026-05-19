package com.synapse.notes.dto;

import com.synapse.notes.NoteEntity.EnergyTag;
import jakarta.validation.constraints.Size;

public record UpdateNoteRequest(
        @Size(max = 255) String title,
        String content,
        Boolean isPinned,
        Boolean isArchived,
        EnergyTag energyTag
) {}

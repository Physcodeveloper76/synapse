package com.synapse.notes.dto;

import com.synapse.notes.NoteEntity.EnergyTag;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record CreateNoteRequest(
        @NotBlank @Size(max = 255) String title,
        String content,
        UUID groupId,
        EnergyTag energyTag
) {}

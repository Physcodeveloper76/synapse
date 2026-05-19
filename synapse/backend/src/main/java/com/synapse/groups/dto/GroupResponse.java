package com.synapse.groups.dto;

import java.time.Instant;
import java.util.UUID;

public record GroupResponse(
        UUID id,
        String name,
        String description,
        UUID createdById,
        Instant createdAt
) {}

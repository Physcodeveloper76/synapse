package com.synapse.activity;

import java.time.Instant;
import java.util.UUID;

public record ActivityFeedResponse(
        UUID id,
        UUID groupId,
        UUID actorId,
        String actorDisplayName,
        String actionType,
        UUID entityId,
        String entityType,
        Instant createdAt
) {}

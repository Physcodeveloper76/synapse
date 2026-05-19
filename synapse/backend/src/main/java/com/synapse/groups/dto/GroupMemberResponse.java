package com.synapse.groups.dto;

import java.time.Instant;
import java.util.UUID;

public record GroupMemberResponse(
        UUID userId,
        String displayName,
        String email,
        String role,
        Instant joinedAt
) {}

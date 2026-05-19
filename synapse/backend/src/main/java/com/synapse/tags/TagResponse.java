package com.synapse.tags;

import java.util.UUID;

public record TagResponse(UUID id, String name, String colorHex, UUID ownerId) {}

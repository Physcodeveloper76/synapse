package com.synapse.groups.dto;

import java.util.List;

public record GroupDetailResponse(
        GroupResponse group,
        List<GroupMemberResponse> members
) {}

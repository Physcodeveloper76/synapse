package com.synapse.activity;

import com.synapse.auth.UserEntity;
import com.synapse.common.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/groups/{groupId}/activity")
@RequiredArgsConstructor
public class ActivityFeedController {

    private final ActivityFeedService activityFeedService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<ActivityFeedResponse>>> getGroupActivity(
            @PathVariable UUID groupId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal UserEntity user) {
        Pageable pageable = PageRequest.of(page, Math.min(size, 100));
        Page<ActivityFeedResponse> feed = activityFeedService.getGroupActivity(groupId, user.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.ok(feed));
    }
}

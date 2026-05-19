package com.synapse.activity;

import com.synapse.auth.UserEntity;
import com.synapse.auth.UserRepository;
import com.synapse.groups.GroupEntity;
import com.synapse.groups.GroupMemberRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ActivityFeedService {

    private final ActivityFeedRepository activityFeedRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final UserRepository userRepository;

    @Transactional
    public void logActivity(UUID groupId, UUID actorId, String actionType,
                            UUID entityId, String entityType) {
        GroupEntity group = new GroupEntity();
        group.setId(groupId);

        UserEntity actor = userRepository.findById(actorId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + actorId));

        ActivityFeedEntity entry = ActivityFeedEntity.builder()
                .group(group)
                .actor(actor)
                .actionType(actionType)
                .entityId(entityId)
                .entityType(entityType)
                .build();

        activityFeedRepository.save(entry);
    }

    @Transactional(readOnly = true)
    public Page<ActivityFeedResponse> getGroupActivity(UUID groupId, UUID userId, Pageable pageable) {
        if (!groupMemberRepository.existsByGroup_IdAndUser_Id(groupId, userId)) {
            throw new AccessDeniedException("You are not a member of this group");
        }
        return activityFeedRepository.findByGroup_IdOrderByCreatedAtDesc(groupId, pageable)
                .map(this::toResponse);
    }

    private ActivityFeedResponse toResponse(ActivityFeedEntity e) {
        return new ActivityFeedResponse(
                e.getId(),
                e.getGroup().getId(),
                e.getActor().getId(),
                e.getActor().getDisplayName(),
                e.getActionType(),
                e.getEntityId(),
                e.getEntityType(),
                e.getCreatedAt()
        );
    }
}

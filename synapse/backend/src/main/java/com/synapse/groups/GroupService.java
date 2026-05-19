package com.synapse.groups;

import com.synapse.activity.ActivityFeedService;
import com.synapse.auth.UserEntity;
import com.synapse.auth.UserRepository;
import com.synapse.groups.dto.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GroupService {

    private final GroupRepository groupRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final UserRepository userRepository;
    private final ActivityFeedService activityFeedService;

    @Transactional(readOnly = true)
    public List<GroupResponse> getUserGroups(UUID userId) {
        return groupRepository.findGroupsByUserId(userId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public GroupDetailResponse getGroupDetail(UUID groupId, UUID userId) {
        assertMembership(groupId, userId);
        GroupEntity group = findGroupOrThrow(groupId);
        List<GroupMemberResponse> members = groupMemberRepository.findByGroup_Id(groupId)
                .stream().map(this::toMemberResponse).collect(Collectors.toList());
        return new GroupDetailResponse(toResponse(group), members);
    }

    @Transactional
    public GroupResponse createGroup(CreateGroupRequest request, UUID creatorId) {
        UserEntity creator = findUserOrThrow(creatorId);

        GroupEntity group = GroupEntity.builder()
                .name(request.name())
                .description(request.description())
                .createdBy(creator)
                .build();
        group = groupRepository.save(group);

        GroupMemberEntity ownerMembership = GroupMemberEntity.builder()
                .group(group)
                .user(creator)
                .role("owner")
                .build();
        groupMemberRepository.save(ownerMembership);

        return toResponse(group);
    }

    @Transactional
    public GroupResponse updateGroup(UUID groupId, CreateGroupRequest request, UUID userId) {
        assertOwner(groupId, userId);
        GroupEntity group = findGroupOrThrow(groupId);
        if (request.name()        != null) group.setName(request.name());
        if (request.description() != null) group.setDescription(request.description());
        return toResponse(groupRepository.save(group));
    }

    @Transactional
    public void deleteGroup(UUID groupId, UUID userId) {
        assertOwner(groupId, userId);
        groupRepository.deleteById(groupId);
    }

    @Transactional
    public GroupMemberResponse inviteMember(UUID groupId, InviteMemberRequest request, UUID inviterId) {
        assertOwner(groupId, inviterId);

        UserEntity invitee = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new EntityNotFoundException("No user found with email: " + request.email()));

        if (groupMemberRepository.existsByGroup_IdAndUser_Id(groupId, invitee.getId())) {
            throw new IllegalStateException("User is already a member of this group");
        }

        GroupEntity group = findGroupOrThrow(groupId);
        GroupMemberEntity member = GroupMemberEntity.builder()
                .group(group)
                .user(invitee)
                .role(request.role())
                .build();
        member = groupMemberRepository.save(member);

        activityFeedService.logActivity(groupId, invitee.getId(), "member_joined", invitee.getId(), null);

        return toMemberResponse(member);
    }

    @Transactional
    public void removeMember(UUID groupId, UUID targetUserId, UUID requesterId) {
        assertOwner(groupId, requesterId);
        if (requesterId.equals(targetUserId)) {
            throw new IllegalArgumentException("Owner cannot remove themselves from the group");
        }
        GroupMemberEntity member = groupMemberRepository.findByGroup_IdAndUser_Id(groupId, targetUserId)
                .orElseThrow(() -> new EntityNotFoundException("Member not found in group"));
        groupMemberRepository.delete(member);
    }

    // --- Access helpers ---

    private void assertMembership(UUID groupId, UUID userId) {
        if (!groupMemberRepository.existsByGroup_IdAndUser_Id(groupId, userId)) {
            throw new AccessDeniedException("You are not a member of this group");
        }
    }

    private void assertOwner(UUID groupId, UUID userId) {
        String role = groupMemberRepository.findRoleByGroupIdAndUserId(groupId, userId)
                .orElseThrow(() -> new AccessDeniedException("You are not a member of this group"));
        if (!"owner".equals(role)) {
            throw new AccessDeniedException("Only group owners can perform this action");
        }
    }

    private GroupEntity findGroupOrThrow(UUID id) {
        return groupRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Group not found: " + id));
    }

    private UserEntity findUserOrThrow(UUID id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + id));
    }

    // --- Mappers ---

    private GroupResponse toResponse(GroupEntity g) {
        return new GroupResponse(g.getId(), g.getName(), g.getDescription(),
                g.getCreatedBy().getId(), g.getCreatedAt());
    }

    private GroupMemberResponse toMemberResponse(GroupMemberEntity m) {
        return new GroupMemberResponse(
                m.getUser().getId(), m.getUser().getDisplayName(),
                m.getUser().getEmail(), m.getRole(), m.getJoinedAt());
    }
}

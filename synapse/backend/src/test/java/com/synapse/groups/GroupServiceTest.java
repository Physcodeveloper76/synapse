package com.synapse.groups;

import com.synapse.activity.ActivityFeedService;
import com.synapse.auth.UserEntity;
import com.synapse.auth.UserRepository;
import com.synapse.groups.dto.CreateGroupRequest;
import com.synapse.groups.dto.InviteMemberRequest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class GroupServiceTest {

    @Mock private GroupRepository groupRepository;
    @Mock private GroupMemberRepository groupMemberRepository;
    @Mock private UserRepository userRepository;
    @Mock private ActivityFeedService activityFeedService;

    @InjectMocks
    private GroupService groupService;

    @Test
    void createGroup_addsCreatorAsOwner() {
        UUID userId = UUID.randomUUID();
        UserEntity creator = UserEntity.builder().id(userId).build();
        when(userRepository.findById(userId)).thenReturn(Optional.of(creator));

        GroupEntity savedGroup = GroupEntity.builder().id(UUID.randomUUID()).name("Team A").createdBy(creator).build();
        when(groupRepository.save(any())).thenReturn(savedGroup);
        when(groupMemberRepository.save(any())).thenReturn(new GroupMemberEntity());

        groupService.createGroup(new CreateGroupRequest("Team A", null), userId);

        verify(groupMemberRepository).save(argThat(m -> "owner".equals(m.getRole())));
    }

    @Test
    void inviteMember_notOwner_throwsAccessDenied() {
        UUID groupId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();
        when(groupMemberRepository.findRoleByGroupIdAndUserId(groupId, userId))
                .thenReturn(Optional.of("editor"));

        assertThrows(AccessDeniedException.class,
                () -> groupService.inviteMember(groupId,
                        new InviteMemberRequest("x@x.com", "editor"), userId));
    }

    @Test
    void inviteMember_alreadyMember_throwsIllegalState() {
        UUID groupId = UUID.randomUUID();
        UUID ownerId = UUID.randomUUID();
        UUID inviteeId = UUID.randomUUID();
        UserEntity invitee = UserEntity.builder().id(inviteeId).email("inv@x.com").build();

        when(groupMemberRepository.findRoleByGroupIdAndUserId(groupId, ownerId))
                .thenReturn(Optional.of("owner"));
        when(userRepository.findByEmail("inv@x.com")).thenReturn(Optional.of(invitee));
        when(groupMemberRepository.existsByGroup_IdAndUser_Id(groupId, inviteeId)).thenReturn(true);

        assertThrows(IllegalStateException.class,
                () -> groupService.inviteMember(groupId,
                        new InviteMemberRequest("inv@x.com", "viewer"), ownerId));
    }
}

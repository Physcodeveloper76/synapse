package com.synapse.groups;

import com.synapse.auth.UserEntity;
import com.synapse.common.ApiResponse;
import com.synapse.groups.dto.*;
import com.synapse.notes.NoteController;
import com.synapse.notes.NoteService;
import com.synapse.notes.dto.NoteResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/groups")
@RequiredArgsConstructor
public class GroupController {

    private final GroupService groupService;
    private final NoteService noteService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<GroupResponse>>> getUserGroups(
            @AuthenticationPrincipal UserEntity user) {
        return ResponseEntity.ok(ApiResponse.ok(groupService.getUserGroups(user.getId())));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<GroupResponse>> createGroup(
            @Valid @RequestBody CreateGroupRequest request,
            @AuthenticationPrincipal UserEntity user) {
        return ResponseEntity.status(201)
                .body(ApiResponse.created(groupService.createGroup(request, user.getId())));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<GroupDetailResponse>> getGroupDetail(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserEntity user) {
        return ResponseEntity.ok(ApiResponse.ok(groupService.getGroupDetail(id, user.getId())));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<GroupResponse>> updateGroup(
            @PathVariable UUID id,
            @Valid @RequestBody CreateGroupRequest request,
            @AuthenticationPrincipal UserEntity user) {
        return ResponseEntity.ok(ApiResponse.ok(groupService.updateGroup(id, request, user.getId())));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteGroup(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserEntity user) {
        groupService.deleteGroup(id, user.getId());
        return ResponseEntity.ok(ApiResponse.message("Group deleted"));
    }

    @PostMapping("/{id}/invite")
    public ResponseEntity<ApiResponse<GroupMemberResponse>> inviteMember(
            @PathVariable UUID id,
            @Valid @RequestBody InviteMemberRequest request,
            @AuthenticationPrincipal UserEntity user) {
        return ResponseEntity.status(201)
                .body(ApiResponse.created(groupService.inviteMember(id, request, user.getId())));
    }

    @DeleteMapping("/{id}/members/{userId}")
    public ResponseEntity<ApiResponse<Void>> removeMember(
            @PathVariable UUID id,
            @PathVariable UUID userId,
            @AuthenticationPrincipal UserEntity user) {
        groupService.removeMember(id, userId, user.getId());
        return ResponseEntity.ok(ApiResponse.message("Member removed"));
    }

    @GetMapping("/{id}/notes")
    public ResponseEntity<ApiResponse<List<NoteResponse>>> getGroupNotes(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserEntity user) {
        return ResponseEntity.ok(ApiResponse.ok(noteService.getGroupNotes(id, user.getId())));
    }
}

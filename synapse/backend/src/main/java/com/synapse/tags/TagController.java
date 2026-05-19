package com.synapse.tags;

import com.synapse.auth.UserEntity;
import com.synapse.common.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
public class TagController {

    private final TagService tagService;

    @GetMapping("/api/tags")
    public ResponseEntity<ApiResponse<List<TagResponse>>> getUserTags(
            @AuthenticationPrincipal UserEntity user) {
        return ResponseEntity.ok(ApiResponse.ok(tagService.getUserTags(user.getId())));
    }

    @PostMapping("/api/tags")
    public ResponseEntity<ApiResponse<TagResponse>> createTag(
            @Valid @RequestBody CreateTagRequest request,
            @AuthenticationPrincipal UserEntity user) {
        return ResponseEntity.status(201).body(ApiResponse.created(tagService.createTag(request, user.getId())));
    }

    @PostMapping("/api/notes/{noteId}/tags/{tagId}")
    public ResponseEntity<ApiResponse<Void>> addTagToNote(
            @PathVariable UUID noteId,
            @PathVariable UUID tagId,
            @AuthenticationPrincipal UserEntity user) {
        tagService.addTagToNote(noteId, tagId, user.getId());
        return ResponseEntity.ok(ApiResponse.message("Tag added to note"));
    }

    @DeleteMapping("/api/notes/{noteId}/tags/{tagId}")
    public ResponseEntity<ApiResponse<Void>> removeTagFromNote(
            @PathVariable UUID noteId,
            @PathVariable UUID tagId,
            @AuthenticationPrincipal UserEntity user) {
        tagService.removeTagFromNote(noteId, tagId, user.getId());
        return ResponseEntity.ok(ApiResponse.message("Tag removed from note"));
    }
}

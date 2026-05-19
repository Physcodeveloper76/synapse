package com.synapse.notes;

import com.synapse.auth.UserEntity;
import com.synapse.common.ApiResponse;
import com.synapse.notes.dto.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/notes")
@RequiredArgsConstructor
public class NoteController {

    private final NoteService noteService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<NoteResponse>>> getPersonalNotes(
            @AuthenticationPrincipal UserEntity user) {
        return ResponseEntity.ok(ApiResponse.ok(noteService.getPersonalNotes(user.getId())));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<NoteResponse>> getNoteById(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserEntity user) {
        return ResponseEntity.ok(ApiResponse.ok(noteService.getNoteById(id, user.getId())));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<NoteResponse>> createNote(
            @Valid @RequestBody CreateNoteRequest request,
            @AuthenticationPrincipal UserEntity user) {
        return ResponseEntity.status(201)
                .body(ApiResponse.created(noteService.createNote(request, user.getId())));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<NoteResponse>> updateNote(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateNoteRequest request,
            @AuthenticationPrincipal UserEntity user) {
        return ResponseEntity.ok(ApiResponse.ok(noteService.updateNote(id, request, user.getId())));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteNote(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserEntity user) {
        noteService.deleteNote(id, user.getId());
        return ResponseEntity.ok(ApiResponse.message("Note archived"));
    }

    @GetMapping("/{id}/history")
    public ResponseEntity<ApiResponse<List<NoteVersionResponse>>> getNoteHistory(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserEntity user) {
        return ResponseEntity.ok(ApiResponse.ok(noteService.getNoteHistory(id, user.getId())));
    }

    @PostMapping("/{id}/restore/{versionId}")
    public ResponseEntity<ApiResponse<NoteResponse>> restoreVersion(
            @PathVariable UUID id,
            @PathVariable UUID versionId,
            @AuthenticationPrincipal UserEntity user) {
        return ResponseEntity.ok(ApiResponse.ok(noteService.restoreVersion(id, versionId, user.getId())));
    }
}

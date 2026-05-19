package com.synapse.notes;

import com.synapse.activity.ActivityFeedService;
import com.synapse.auth.UserEntity;
import com.synapse.auth.UserRepository;
import com.synapse.groups.GroupEntity;
import com.synapse.groups.GroupMemberRepository;
import com.synapse.notes.dto.*;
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
public class NoteService {

    private final NoteRepository noteRepository;
    private final NoteVersionRepository noteVersionRepository;
    private final UserRepository userRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final ActivityFeedService activityFeedService;

    // --- Read ---

    @Transactional(readOnly = true)
    public List<NoteResponse> getPersonalNotes(UUID userId) {
        return noteRepository
                .findByOwner_IdAndGroupIsNullAndIsArchivedFalseOrderByIsPinnedDescUpdatedAtDesc(userId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public NoteResponse getNoteById(UUID noteId, UUID userId) {
        NoteEntity note = findNoteOrThrow(noteId);
        assertReadAccess(note, userId);
        return toResponse(note);
    }

    @Transactional(readOnly = true)
    public List<NoteResponse> getGroupNotes(UUID groupId, UUID userId) {
        assertGroupMembership(groupId, userId);
        return noteRepository.findActiveByGroupId(groupId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<NoteVersionResponse> getNoteHistory(UUID noteId, UUID userId) {
        NoteEntity note = findNoteOrThrow(noteId);
        assertReadAccess(note, userId);
        return noteVersionRepository.findByNote_IdOrderByChangedAtDesc(noteId)
                .stream().map(this::toVersionResponse).collect(Collectors.toList());
    }

    // --- Write ---

    @Transactional
    public NoteResponse createNote(CreateNoteRequest request, UUID userId) {
        UserEntity owner = findUserOrThrow(userId);

        GroupEntity group = null;
        if (request.groupId() != null) {
            assertGroupMembership(request.groupId(), userId);
            assertGroupEditAccess(request.groupId(), userId);
            group = new GroupEntity();
            group.setId(request.groupId());
        }

        NoteEntity note = NoteEntity.builder()
                .title(request.title())
                .content(request.content())
                .owner(owner)
                .group(group)
                .energyTag(request.energyTag())
                .isPinned(false)
                .isArchived(false)
                .build();

        note = noteRepository.save(note);

        if (group != null) {
            activityFeedService.logActivity(
                    group.getId(), userId, "note_created", note.getId(), "note");
        }

        return toResponse(note);
    }

    @Transactional
    public NoteResponse updateNote(UUID noteId, UpdateNoteRequest request, UUID userId) {
        NoteEntity note = findNoteOrThrow(noteId);
        assertWriteAccess(note, userId);

        // Snapshot current content before updating (version history)
        UserEntity editor = findUserOrThrow(userId);
        NoteVersionEntity version = NoteVersionEntity.builder()
                .note(note)
                .changedBy(editor)
                .contentSnapshot(note.getContent())
                .build();
        noteVersionRepository.save(version);

        // Apply updates (partial)
        if (request.title()      != null) note.setTitle(request.title());
        if (request.content()    != null) note.setContent(request.content());
        if (request.isPinned()   != null) note.setPinned(request.isPinned());
        if (request.isArchived() != null) note.setArchived(request.isArchived());
        if (request.energyTag()  != null) note.setEnergyTag(request.energyTag());

        note = noteRepository.save(note);

        if (note.getGroup() != null) {
            activityFeedService.logActivity(
                    note.getGroup().getId(), userId, "note_updated", note.getId(), "note");
        }

        return toResponse(note);
    }

    @Transactional
    public void deleteNote(UUID noteId, UUID userId) {
        NoteEntity note = findNoteOrThrow(noteId);
        assertWriteAccess(note, userId);
        note.setArchived(true);
        noteRepository.save(note);
    }

    @Transactional
    public NoteResponse restoreVersion(UUID noteId, UUID versionId, UUID userId) {
        NoteEntity note = findNoteOrThrow(noteId);
        assertWriteAccess(note, userId);

        NoteVersionEntity targetVersion = noteVersionRepository.findById(versionId)
                .orElseThrow(() -> new EntityNotFoundException("Version not found: " + versionId));

        if (!targetVersion.getNote().getId().equals(noteId)) {
            throw new IllegalArgumentException("Version does not belong to this note");
        }

        // Snapshot current state first
        UserEntity editor = findUserOrThrow(userId);
        NoteVersionEntity currentSnapshot = NoteVersionEntity.builder()
                .note(note)
                .changedBy(editor)
                .contentSnapshot(note.getContent())
                .build();
        noteVersionRepository.save(currentSnapshot);

        // Restore
        note.setContent(targetVersion.getContentSnapshot());
        note = noteRepository.save(note);

        return toResponse(note);
    }

    // --- Access control helpers ---

    private void assertReadAccess(NoteEntity note, UUID userId) {
        boolean isOwner = note.getOwner().getId().equals(userId);
        boolean isGroupMember = note.getGroup() != null &&
                groupMemberRepository.existsByGroup_IdAndUser_Id(note.getGroup().getId(), userId);
        if (!isOwner && !isGroupMember) {
            throw new AccessDeniedException("You do not have read access to this note");
        }
    }

    private void assertWriteAccess(NoteEntity note, UUID userId) {
        boolean isOwner = note.getOwner().getId().equals(userId);
        if (isOwner) return;

        if (note.getGroup() != null) {
            String role = groupMemberRepository
                    .findRoleByGroupIdAndUserId(note.getGroup().getId(), userId)
                    .orElseThrow(() -> new AccessDeniedException("You are not a member of this group"));
            if ("viewer".equals(role)) {
                throw new AccessDeniedException("Viewers cannot modify notes");
            }
        } else {
            throw new AccessDeniedException("You do not have write access to this note");
        }
    }

    private void assertGroupMembership(UUID groupId, UUID userId) {
        if (!groupMemberRepository.existsByGroup_IdAndUser_Id(groupId, userId)) {
            throw new AccessDeniedException("You are not a member of this group");
        }
    }

    private void assertGroupEditAccess(UUID groupId, UUID userId) {
        String role = groupMemberRepository.findRoleByGroupIdAndUserId(groupId, userId)
                .orElseThrow(() -> new AccessDeniedException("Not a group member"));
        if ("viewer".equals(role)) {
            throw new AccessDeniedException("Viewers cannot create notes in this group");
        }
    }

    // --- Finder helpers ---

    private NoteEntity findNoteOrThrow(UUID id) {
        return noteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found: " + id));
    }

    private UserEntity findUserOrThrow(UUID id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + id));
    }

    // --- Mappers ---

    NoteResponse toResponse(NoteEntity n) {
        return new NoteResponse(
                n.getId(),
                n.getTitle(),
                n.getContent(),
                n.getOwner().getId(),
                n.getOwner().getDisplayName(),
                n.getGroup() != null ? n.getGroup().getId() : null,
                n.isPinned(),
                n.isArchived(),
                n.getEnergyTag(),
                n.getCreatedAt(),
                n.getUpdatedAt()
        );
    }

    private NoteVersionResponse toVersionResponse(NoteVersionEntity v) {
        return new NoteVersionResponse(
                v.getId(),
                v.getNote().getId(),
                v.getChangedBy().getId(),
                v.getChangedBy().getDisplayName(),
                v.getContentSnapshot(),
                v.getChangedAt()
        );
    }
}

package com.synapse.notes;

import com.synapse.activity.ActivityFeedService;
import com.synapse.auth.UserEntity;
import com.synapse.auth.UserRepository;
import com.synapse.groups.GroupMemberRepository;
import com.synapse.notes.dto.CreateNoteRequest;
import com.synapse.notes.dto.NoteResponse;
import com.synapse.notes.dto.UpdateNoteRequest;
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
class NoteServiceTest {

    @Mock private NoteRepository noteRepository;
    @Mock private NoteVersionRepository noteVersionRepository;
    @Mock private UserRepository userRepository;
    @Mock private GroupMemberRepository groupMemberRepository;
    @Mock private ActivityFeedService activityFeedService;

    @InjectMocks
    private NoteService noteService;

    @Test
    void createPersonalNote_success() {
        UUID userId = UUID.randomUUID();
        UserEntity owner = UserEntity.builder().id(userId).email("u@u.com").displayName("U").build();
        when(userRepository.findById(userId)).thenReturn(Optional.of(owner));

        NoteEntity saved = NoteEntity.builder()
                .id(UUID.randomUUID()).title("My Note").content("Content").owner(owner).build();
        when(noteRepository.save(any())).thenReturn(saved);

        NoteResponse result = noteService.createNote(
                new CreateNoteRequest("My Note", "Content", null, null), userId);

        assertNotNull(result);
        assertEquals("My Note", result.title());
        assertNull(result.groupId());
    }

    @Test
    void updateNote_snapshotsVersionBeforeUpdate() {
        UUID userId = UUID.randomUUID();
        UUID noteId = UUID.randomUUID();
        UserEntity owner = UserEntity.builder().id(userId).email("u@u.com").displayName("U").build();
        NoteEntity note = NoteEntity.builder()
                .id(noteId).title("Old").content("Old content").owner(owner).build();

        when(noteRepository.findById(noteId)).thenReturn(Optional.of(note));
        when(userRepository.findById(userId)).thenReturn(Optional.of(owner));
        when(noteVersionRepository.save(any())).thenReturn(new NoteVersionEntity());
        when(noteRepository.save(any())).thenReturn(note);

        noteService.updateNote(noteId, new UpdateNoteRequest("New Title", "New content", null, null, null), userId);

        verify(noteVersionRepository).save(any(NoteVersionEntity.class));
        verify(noteRepository).save(note);
    }

    @Test
    void getNoteById_notOwnerNotMember_throwsAccessDenied() {
        UUID ownerId = UUID.randomUUID();
        UUID requesterId = UUID.randomUUID();
        UUID noteId = UUID.randomUUID();
        UserEntity owner = UserEntity.builder().id(ownerId).build();
        NoteEntity note = NoteEntity.builder().id(noteId).owner(owner).build();

        when(noteRepository.findById(noteId)).thenReturn(Optional.of(note));
        when(groupMemberRepository.existsByGroup_IdAndUser_Id(any(), any())).thenReturn(false);

        assertThrows(AccessDeniedException.class,
                () -> noteService.getNoteById(noteId, requesterId));
    }

    @Test
    void deleteNote_softDeletes() {
        UUID userId = UUID.randomUUID();
        UUID noteId = UUID.randomUUID();
        UserEntity owner = UserEntity.builder().id(userId).build();
        NoteEntity note = NoteEntity.builder().id(noteId).owner(owner).isArchived(false).build();

        when(noteRepository.findById(noteId)).thenReturn(Optional.of(note));
        when(noteRepository.save(any())).thenReturn(note);

        noteService.deleteNote(noteId, userId);

        assertTrue(note.isArchived());
        verify(noteRepository).save(note);
    }
}

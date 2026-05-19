package com.synapse.tags;

import com.synapse.auth.UserEntity;
import com.synapse.auth.UserRepository;
import com.synapse.notes.NoteEntity;
import com.synapse.notes.NoteRepository;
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
public class TagService {

    private final TagRepository tagRepository;
    private final NoteTagRepository noteTagRepository;
    private final UserRepository userRepository;
    private final NoteRepository noteRepository;

    @Transactional(readOnly = true)
    public List<TagResponse> getUserTags(UUID userId) {
        return tagRepository.findByOwner_Id(userId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public TagResponse createTag(CreateTagRequest request, UUID userId) {
        UserEntity owner = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));
        TagEntity tag = TagEntity.builder()
                .name(request.name())
                .colorHex(request.colorHex())
                .owner(owner)
                .build();
        return toResponse(tagRepository.save(tag));
    }

    @Transactional
    public void addTagToNote(UUID noteId, UUID tagId, UUID userId) {
        NoteEntity note = noteRepository.findById(noteId)
                .orElseThrow(() -> new EntityNotFoundException("Note not found: " + noteId));
        if (!note.getOwner().getId().equals(userId)) {
            throw new AccessDeniedException("You can only tag your own notes");
        }
        TagEntity tag = tagRepository.findById(tagId)
                .orElseThrow(() -> new EntityNotFoundException("Tag not found: " + tagId));
        if (!tag.getOwner().getId().equals(userId)) {
            throw new AccessDeniedException("You can only use your own tags");
        }
        NoteTagEntity noteTag = new NoteTagEntity(note, tag);
        noteTagRepository.save(noteTag);
    }

    @Transactional
    public void removeTagFromNote(UUID noteId, UUID tagId, UUID userId) {
        NoteEntity note = noteRepository.findById(noteId)
                .orElseThrow(() -> new EntityNotFoundException("Note not found"));
        if (!note.getOwner().getId().equals(userId)) {
            throw new AccessDeniedException("You can only modify your own notes");
        }
        noteTagRepository.deleteByNote_IdAndTag_Id(noteId, tagId);
    }

    private TagResponse toResponse(TagEntity t) {
        return new TagResponse(t.getId(), t.getName(), t.getColorHex(), t.getOwner().getId());
    }
}

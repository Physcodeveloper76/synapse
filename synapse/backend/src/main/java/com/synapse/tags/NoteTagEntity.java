package com.synapse.tags;

import com.synapse.notes.NoteEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "note_tags")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@IdClass(NoteTagId.class)
public class NoteTagEntity {

    @Id
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "note_id", nullable = false)
    private NoteEntity note;

    @Id
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tag_id", nullable = false)
    private TagEntity tag;
}

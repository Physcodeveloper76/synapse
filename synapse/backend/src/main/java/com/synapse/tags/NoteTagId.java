package com.synapse.tags;

import java.io.Serializable;
import java.util.UUID;

public class NoteTagId implements Serializable {
    private UUID note;
    private UUID tag;

    public NoteTagId() {}
    public NoteTagId(UUID note, UUID tag) {
        this.note = note;
        this.tag = tag;
    }
}

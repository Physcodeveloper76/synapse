package com.synapse.tags;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface NoteTagRepository extends JpaRepository<NoteTagEntity, NoteTagId> {
    List<NoteTagEntity> findByNote_Id(UUID noteId);
    void deleteByNote_IdAndTag_Id(UUID noteId, UUID tagId);
}

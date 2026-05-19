package com.synapse.notes;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface NoteRepository extends JpaRepository<NoteEntity, UUID> {

    /** Personal notes — no group, not archived */
    List<NoteEntity> findByOwner_IdAndGroupIsNullAndIsArchivedFalseOrderByIsPinnedDescUpdatedAtDesc(UUID ownerId);

    /** Group notes — not archived */
    @Query("SELECT n FROM NoteEntity n WHERE n.group.id = :groupId AND n.isArchived = false " +
           "ORDER BY n.isPinned DESC, n.updatedAt DESC")
    List<NoteEntity> findActiveByGroupId(@Param("groupId") UUID groupId);

    /** All notes in any of the given groups */
    @Query("SELECT n FROM NoteEntity n WHERE n.group.id IN :groupIds AND n.isArchived = false")
    List<NoteEntity> findByGroupIdIn(@Param("groupIds") List<UUID> groupIds);
}

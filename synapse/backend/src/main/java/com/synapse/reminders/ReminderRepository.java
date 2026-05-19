package com.synapse.reminders;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Repository
public interface ReminderRepository extends JpaRepository<ReminderEntity, UUID> {

    /** Personal + group reminders for a user (all reminders they own) */
    List<ReminderEntity> findByOwner_IdAndIsCompletedFalseOrderByDueAtAsc(UUID ownerId);

    /** All non-completed reminders for a user (personal + group) */
    @Query("""
        SELECT r FROM ReminderEntity r
        WHERE r.isCompleted = false
          AND (r.owner.id = :userId
               OR (r.group IS NOT NULL AND EXISTS (
                   SELECT gm FROM GroupMemberEntity gm
                   WHERE gm.group.id = r.group.id AND gm.user.id = :userId
               )))
        ORDER BY r.dueAt ASC
        """)
    List<ReminderEntity> findAllAccessibleByUser(@Param("userId") UUID userId);

    /** Due within a time window — used by NotificationBatchingService */
    @Query("""
        SELECT r FROM ReminderEntity r
        WHERE r.owner.id = :ownerId
          AND r.isCompleted = false
          AND r.dueAt >= :windowStart
          AND r.dueAt <= :windowEnd
        """)
    List<ReminderEntity> findByOwnerAndDueAtBetween(
            @Param("ownerId") UUID ownerId,
            @Param("windowStart") Instant windowStart,
            @Param("windowEnd") Instant windowEnd);

    /** Group reminders */
    List<ReminderEntity> findByGroup_IdAndIsCompletedFalseOrderByDueAtAsc(UUID groupId);
}

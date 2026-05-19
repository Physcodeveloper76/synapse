package com.synapse.reminders;

import com.synapse.auth.UserEntity;
import com.synapse.groups.GroupEntity;
import com.synapse.notes.NoteEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "reminders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReminderEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "description")
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false, updatable = false)
    private UserEntity owner;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id")
    private GroupEntity group;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "linked_note_id")
    private NoteEntity linkedNote;

    @Column(name = "due_at", nullable = false)
    private Instant dueAt;

    @Column(name = "recurrence_rule")
    private String recurrenceRule;

    @Column(name = "is_completed", nullable = false)
    @Builder.Default
    private boolean isCompleted = false;

    @Column(name = "completed_at")
    private Instant completedAt;

    /** Self-referential chain — when this reminder is completed, activate the next one */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "chain_next_reminder_id")
    private ReminderEntity chainNextReminder;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = Instant.now();
    }
}

package com.synapse.notifications;

import com.synapse.reminders.ReminderEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "reminder_notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReminderNotificationEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reminder_id", nullable = false, updatable = false)
    private ReminderEntity reminder;

    @Column(name = "channel", nullable = false)
    private String channel; // in_app | email | sms

    @Column(name = "sent_at")
    private Instant sentAt;

    @Column(name = "status", nullable = false)
    private String status; // pending | sent | failed
}

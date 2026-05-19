package com.synapse.notifications;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface ReminderNotificationRepository extends JpaRepository<ReminderNotificationEntity, UUID> {
}

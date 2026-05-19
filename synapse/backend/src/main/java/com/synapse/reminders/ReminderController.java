package com.synapse.reminders;

import com.synapse.auth.UserEntity;
import com.synapse.common.ApiResponse;
import com.synapse.reminders.dto.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/reminders")
@RequiredArgsConstructor
public class ReminderController {

    private final ReminderService reminderService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ReminderResponse>>> getUserReminders(
            @AuthenticationPrincipal UserEntity user) {
        return ResponseEntity.ok(ApiResponse.ok(reminderService.getUserReminders(user.getId())));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ReminderResponse>> createReminder(
            @Valid @RequestBody CreateReminderRequest request,
            @AuthenticationPrincipal UserEntity user) {
        return ResponseEntity.status(201)
                .body(ApiResponse.created(reminderService.createReminder(request, user.getId())));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ReminderResponse>> updateReminder(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateReminderRequest request,
            @AuthenticationPrincipal UserEntity user) {
        return ResponseEntity.ok(ApiResponse.ok(reminderService.updateReminder(id, request, user.getId())));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteReminder(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserEntity user) {
        reminderService.deleteReminder(id, user.getId());
        return ResponseEntity.ok(ApiResponse.message("Reminder removed"));
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<ApiResponse<ReminderResponse>> completeReminder(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserEntity user) {
        return ResponseEntity.ok(ApiResponse.ok(reminderService.completeReminder(id, user.getId())));
    }
}

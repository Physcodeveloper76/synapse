package com.synapse.groups.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record InviteMemberRequest(
        @NotBlank @Email String email,
        @NotBlank @Pattern(regexp = "editor|viewer") String role
) {}

package com.synapse.auth;

import com.synapse.auth.dto.LoginRequest;
import com.synapse.auth.dto.RegisterRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtUtil jwtUtil;
    @Mock private HttpServletResponse response;

    @InjectMocks
    private AuthService authService;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(authService, "accessTokenCookieName", "access_token");
        ReflectionTestUtils.setField(authService, "refreshTokenCookieName", "refresh_token");
        ReflectionTestUtils.setField(authService, "cookieSecure", false);
        ReflectionTestUtils.setField(authService, "sameSite", "Strict");
    }

    @Test
    void register_success_returnsAuthResponse() {
        RegisterRequest req = new RegisterRequest("test@example.com", "password123", "Test User");
        when(userRepository.existsByEmail("test@example.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("hashed");
        UserEntity saved = UserEntity.builder()
                .id(UUID.randomUUID())
                .email("test@example.com")
                .displayName("Test User")
                .passwordHash("hashed")
                .isActive(true)
                .build();
        when(userRepository.save(any())).thenReturn(saved);
        when(jwtUtil.generateAccessToken(any(), any())).thenReturn("access");
        when(jwtUtil.generateRefreshToken(any())).thenReturn("refresh");
        when(jwtUtil.getAccessTokenExpiryMs()).thenReturn(900000L);
        when(jwtUtil.getRefreshTokenExpiryMs()).thenReturn(604800000L);

        var result = authService.register(req, response);

        assertNotNull(result);
        assertEquals("test@example.com", result.email());
        verify(userRepository).save(any());
    }

    @Test
    void register_duplicateEmail_throwsIllegalState() {
        when(userRepository.existsByEmail("dup@example.com")).thenReturn(true);
        RegisterRequest req = new RegisterRequest("dup@example.com", "pass1234", "Dup");
        assertThrows(IllegalStateException.class, () -> authService.register(req, response));
    }

    @Test
    void login_wrongPassword_throwsBadCredentials() {
        UserEntity user = UserEntity.builder()
                .id(UUID.randomUUID()).email("u@u.com").passwordHash("hashed").isActive(true).build();
        when(userRepository.findByEmail("u@u.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong", "hashed")).thenReturn(false);

        LoginRequest req = new LoginRequest("u@u.com", "wrong");
        assertThrows(BadCredentialsException.class, () -> authService.login(req, response));
    }

    @Test
    void login_inactiveAccount_throwsBadCredentials() {
        UserEntity user = UserEntity.builder()
                .id(UUID.randomUUID()).email("u@u.com").passwordHash("hashed").isActive(false).build();
        when(userRepository.findByEmail("u@u.com")).thenReturn(Optional.of(user));

        LoginRequest req = new LoginRequest("u@u.com", "pass");
        assertThrows(BadCredentialsException.class, () -> authService.login(req, response));
    }
}

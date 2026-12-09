package com.clinic.queue.service;

import com.clinic.queue.dto.request.LoginRequest;
import com.clinic.queue.dto.request.RegisterRequest;
import com.clinic.queue.dto.response.AuthResponse;
import com.clinic.queue.entity.User;
import com.clinic.queue.exception.BadRequestException;
import com.clinic.queue.exception.ConflictException;
import com.clinic.queue.repository.UserRepository;
import com.clinic.queue.security.JwtService;

import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    private final AuthenticationManager authenticationManager;

    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {

        String email = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {

            throw new ConflictException(
                    "Email address is already registered");
        }

        if (request.password()
                .getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new BadRequestException(
                    "Password must not exceed 72 UTF-8 bytes");
        }

        User user = User.builder()
                .name(request.name().trim())
                .email(email)
                .passwordHash(
                        passwordEncoder.encode(request.password()))
                .role(request.role())
                .build();

        User savedUser = userRepository.save(user);

        return createAuthResponse(savedUser);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {

        String email = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        email,
                        request.password()
                )
        );

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new BadCredentialsException(
                                "Invalid credentials"));

        return createAuthResponse(user);
    }

    private AuthResponse createAuthResponse(User user) {

        return new AuthResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                jwtService.generateToken(user),
                "Bearer"
        );
    }
}
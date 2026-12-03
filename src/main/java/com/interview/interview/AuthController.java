package com.interview.interview;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;

    public AuthController(
            AuthService authService,
            JwtService jwtService,
            RefreshTokenService refreshTokenService) {

        this.authService = authService;
        this.jwtService = jwtService;
        this.refreshTokenService = refreshTokenService;
    }

    @PostMapping("/register")
    public String register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request.getEmail(), request.getPassword());
    }

    @PostMapping("/refresh")
    public AuthResponse refreshToken(@Valid @RequestBody RefreshRequest request) {

        return authService.refreshAccessToken(
                request.getRefreshToken()
        );
    }
    @PostMapping("/logout")
    public String logout(@Valid @RequestBody RefreshRequest request) {

        refreshTokenService.deleteRefreshToken(
                request.getRefreshToken()
        );

        return "Logout successful!";
    }

    @GetMapping("/profile")
    public Map<String, String> getProfile(
            @RequestHeader("Authorization") String token) {

        String email = jwtService.extractEmail(
                token.replace("Bearer ", "")
        );

        String name = email.split("@")[0];

        return Map.of(
                "name", name,
                "email", email
        );
    }
}

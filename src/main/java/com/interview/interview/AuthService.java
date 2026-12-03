package com.interview.interview;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;

    public AuthService(
            AppUserRepository appUserRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            RefreshTokenService refreshTokenService) {

        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.refreshTokenService = refreshTokenService;
    }
    public String register(RegisterRequest request) {
        if (appUserRepository.findByEmail(request.getEmail()).isPresent()) {
            return "Email already registered!";
        }

        AppUser user = new AppUser();
        user.setName(request.getName());
        user.setEmail(request.getEmail());

        String hashedPassword = passwordEncoder.encode(request.getPassword());
        user.setPassword(hashedPassword);

        appUserRepository.save(user);

        return "User registered successfully!";
    }

    public AuthResponse login(String email, String password) {

        AppUser user = appUserRepository.findByEmail(email).orElse(null);

        if (user == null) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.UNAUTHORIZED,
                    "User not found!"
            );
        }

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.UNAUTHORIZED,
                    "Invalid password!"
            );
        }

        String accessToken = jwtService.generateToken(user.getEmail());

        String refreshToken =
                refreshTokenService.createRefreshToken(user.getEmail());

        return new AuthResponse(accessToken, refreshToken);
    }
    public AuthResponse refreshAccessToken(String token) {

        RefreshToken refreshToken =
                refreshTokenService.verifyExpiration(token);

        String newAccessToken =
                jwtService.generateToken(refreshToken.getEmail());

        String newRefreshToken =
                refreshTokenService.rotateRefreshToken(token);

        return new AuthResponse(
                newAccessToken,
                newRefreshToken
        );
    }
}

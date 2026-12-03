package com.interview.interview;

import org.springframework.stereotype.Service;
import java.util.Date;
import java.util.UUID;

@Service
public class RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;

    public RefreshTokenService(RefreshTokenRepository refreshTokenRepository) {
        this.refreshTokenRepository = refreshTokenRepository;
    }

    public String createRefreshToken(String email) {

        RefreshToken refreshToken = new RefreshToken();

        refreshToken.setToken(UUID.randomUUID().toString());

        refreshToken.setEmail(email);

        refreshToken.setExpiryDate(
                new Date(System.currentTimeMillis() + 7L * 24 * 60 * 60 * 1000)
        );

        refreshTokenRepository.save(refreshToken);

        return refreshToken.getToken();
    }
    public RefreshToken verifyExpiration(String token) {

        RefreshToken refreshToken = refreshTokenRepository
                .findByToken(token)
                .orElseThrow(() -> new RuntimeException("Refresh token not found!"));

        if (refreshToken.getExpiryDate().before(new Date())) {

            refreshTokenRepository.delete(refreshToken);

            throw new RuntimeException("Refresh token expired!");
        }

        return refreshToken;
    }
    public String rotateRefreshToken(String token) {

        RefreshToken refreshToken = verifyExpiration(token);

        String newToken = UUID.randomUUID().toString();

        refreshToken.setToken(newToken);

        refreshTokenRepository.save(refreshToken);

        return newToken;
    }
    public void deleteRefreshToken(String token) {

        RefreshToken refreshToken = refreshTokenRepository
                .findByToken(token)
                .orElseThrow(() -> new RuntimeException("Refresh token not found!"));

        refreshTokenRepository.delete(refreshToken);
    }
}

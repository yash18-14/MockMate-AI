package com.interview.interview;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;

@Service
public class GeminiLiveTokenService {

    private final String apiKey;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    private static final String TOKEN_URL =
            "https://generativelanguage.googleapis.com/v1beta/auth_tokens";

    private static final String MODEL = "gemini-3.8-live";

    public GeminiLiveTokenService() {

        this.apiKey = System.getenv("GEMINI_API_KEY");

        if (apiKey == null || apiKey.isBlank()) {
            throw new RuntimeException("Gemini API Key not found!");
        }

        this.objectMapper = new ObjectMapper();

        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(20))
                .build();
    }

    public String generateToken(String systemInstruction) {

        try {
            Instant now = Instant.now();

            Map<String, Object> liveConfig = Map.of(
                    "responseModalities", List.of("AUDIO"),
                    "systemInstruction",
                    Map.of("parts", List.of(
                            Map.of("text", systemInstruction)
                    )),
                    "inputAudioTranscription", Map.of(),
                    "outputAudioTranscription", Map.of(),
                    "sessionResumption", Map.of(),
                    "speechConfig",
                    Map.of(
                            "voiceConfig",
                            Map.of(
                                    "prebuiltVoiceConfig",
                                    Map.of("voiceName", "Kore")
                            )
                    )
            );

            Map<String, Object> requestBody = Map.of(
                    "uses", 1,
                    "expireTime", now.plusSeconds(1800).toString(),
                    "newSessionExpireTime", now.plusSeconds(300).toString()
            );

            String jsonBody =
                    objectMapper.writeValueAsString(requestBody);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(TOKEN_URL))
                    .header("x-goog-api-key", apiKey)
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(30))
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

            if (response.statusCode() != 200) {
                throw new RuntimeException(
                        "Gemini token API failed. HTTP "
                                + response.statusCode()
                                + ": " + response.body()
                );
            }

            JsonNode jsonResponse =
                    objectMapper.readTree(response.body());

            String token = jsonResponse.path("name").asText();

            if (token == null || token.isBlank()) {
                throw new RuntimeException(
                        "Gemini returned an empty authentication token."
                );
            }

            return token;

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();
            throw new RuntimeException(
                    "Token generation interrupted.", e
            );

        } catch (Exception e) {

            throw new RuntimeException(
                    "Unable to generate Gemini Live token: "
                            + e.getMessage(), e
            );
        }
    }
}

package com.interview.interview;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
public class GeminiService {

    private final String apiKey;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    private static final List<String> MODELS = List.of(
            "gemini-3.8-flash",
            "gemini-3.5-flash-lite",
            "gemini-3.5-flash"
    );

    private static final int MAX_RETRIES = 2;

    public GeminiService() {

        this.apiKey = System.getenv("GEMINI_API_KEY");

        if (apiKey == null || apiKey.isBlank()) {
            throw new RuntimeException("Gemini API Key not found!");
        }

        this.objectMapper = new ObjectMapper();

        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(20))
                .build();
    }

    public String generateResponse(String prompt) {

        String lastError = "No Gemini model responded.";

        for (String model : MODELS) {

            for (int attempt = 1; attempt <= MAX_RETRIES; attempt++) {

                try {

                    System.out.println(
                            "Trying Gemini model: " + model
                                    + " | Attempt: " + attempt
                    );

                    Map<String, Object> requestBody = Map.of(
                            "contents",
                            List.of(
                                    Map.of(
                                            "parts",
                                            List.of(
                                                    Map.of("text", prompt)
                                            )
                                    )
                            ),
                            "generationConfig",
                            Map.of(
                                    "temperature", 0.9,
                                    "topP", 0.95,
                                    "topK", 40,
                                    "candidateCount", 1
                            )
                    );

                    String jsonBody =
                            objectMapper.writeValueAsString(requestBody);

                    HttpRequest request = HttpRequest.newBuilder()
                            .uri(URI.create(
                                    "https://generativelanguage.googleapis.com/v1beta/models/"
                                            + model + ":generateContent"
                            ))
                            .header("x-goog-api-key", apiKey)
                            .header("Content-Type", "application/json")
                            .timeout(Duration.ofSeconds(180))
                            .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                            .build();

                    HttpResponse<String> response = httpClient.send(
                            request,
                            HttpResponse.BodyHandlers.ofString()
                    );

                    int statusCode = response.statusCode();

                    if (statusCode == 200) {

                        JsonNode jsonResponse =
                                objectMapper.readTree(response.body());

                        String answer = jsonResponse
                                .path("candidates")
                                .path(0)
                                .path("content")
                                .path("parts")
                                .path(0)
                                .path("text")
                                .asText();

                        if (answer == null || answer.isBlank()) {
                            throw new RuntimeException(
                                    "Gemini returned an empty response from "
                                            + model
                            );
                        }

                        System.out.println(
                                "Gemini response received from: " + model
                        );

                        return answer;
                    }

                    lastError = "Model " + model
                            + " returned HTTP " + statusCode
                            + ": " + response.body();

                    boolean retryable =
                            statusCode == 429 ||
                                    statusCode == 500 ||
                                    statusCode == 502 ||
                                    statusCode == 503 ||
                                    statusCode == 504;

                    if (!retryable) {
                        throw new RuntimeException(lastError);
                    }

                    System.err.println(
                            "Model unavailable: " + model
                                    + " | HTTP: " + statusCode
                    );

                    if (attempt < MAX_RETRIES) {
                        Thread.sleep(1000L);
                    }

                } catch (InterruptedException e) {

                    Thread.currentThread().interrupt();

                    throw new RuntimeException(
                            "Gemini request was interrupted.", e
                    );

                } catch (IOException e) {

                    lastError = e.getMessage();

                    System.err.println(
                            "Gemini IO error for " + model
                                    + ": " + e.getMessage()
                    );

                    break;

                } catch (RuntimeException e) {

                    throw e;

                } catch (Exception e) {

                    lastError = e.getMessage();

                    System.err.println(
                            "Gemini request failed for " + model
                                    + ": " + e.getMessage()
                    );

                    break;
                }
            }

            System.out.println(
                    "Switching to next Gemini model..."
            );
        }

        throw new RuntimeException(
                "All Gemini models are currently unavailable. "
                        + "Please try again later. Details: " + lastError
        );
    }
}

package com.interview.interview;

import java.util.List;

public class VoiceInterviewCompletionRequest {

    private Long sessionId;
    private List<TranscriptMessage> transcript;

    public Long getSessionId() {
        return sessionId;
    }

    public void setSessionId(Long sessionId) {
        this.sessionId = sessionId;
    }

    public List<TranscriptMessage> getTranscript() {
        return transcript;
    }

    public void setTranscript(List<TranscriptMessage> transcript) {
        this.transcript = transcript;
    }

    public static class TranscriptMessage {

        private String speaker;
        private String text;

        public String getSpeaker() {
            return speaker;
        }

        public void setSpeaker(String speaker) {
            this.speaker = speaker;
        }

        public String getText() {
            return text;
        }

        public void setText(String text) {
            this.text = text;
        }
    }
}


import { useEffect, useRef, useState } from 'react'
import { GoogleGenAI } from '@google/genai'
import API_BASE_URL from '../api'
import './VoiceInterviewRoom.css'

const MODEL = 'gemini-3.8-live'

function VoiceInterviewRoom({
                                interview,
                                onInterviewComplete,
                                onBack
                            }) {
    const [status, setStatus] = useState('idle')
    const [isMuted, setIsMuted] = useState(false)
    const [transcript, setTranscript] = useState([])
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)

    const sessionRef = useRef(null)
    const micStreamRef = useRef(null)
    const inputContextRef = useRef(null)
    const outputContextRef = useRef(null)
    const processorRef = useRef(null)
    const sourceRef = useRef(null)
    const silentGainRef = useRef(null)
    const playbackSourcesRef = useRef([])
    const nextPlaybackTimeRef = useRef(0)
    const mutedRef = useRef(false)
    const mountedRef = useRef(true)

    const hasCandidateAnswers = transcript.some(
        message =>
            message.speaker === 'You' &&
            message.text?.trim()
    )

    useEffect(() => {
        mountedRef.current = true

        return () => {
            mountedRef.current = false
            cleanupVoice()
        }
    }, [])

    const addTranscript = (speaker, text) => {
        if (!text?.trim() || !mountedRef.current) return

        const cleanText = text.trim()

        setTranscript(previous => {
            const updated = [...previous]
            const lastMessage = updated[updated.length - 1]

            if (lastMessage && lastMessage.speaker === speaker) {
                updated[updated.length - 1] = {
                    ...lastMessage,
                    text: `${lastMessage.text} ${cleanText}`
                }

                return updated
            }

            return [
                ...updated,
                {
                    id: `${Date.now()}-${Math.random()}`,
                    speaker,
                    text: cleanText
                }
            ]
        })
    }

    const stopPlayback = () => {
        playbackSourcesRef.current.forEach(source => {
            try {
                source.stop()
            } catch {
                // Source may already have stopped.
            }
        })

        playbackSourcesRef.current = []
        nextPlaybackTimeRef.current = 0
    }

    const cleanupVoice = () => {
        try {
            sessionRef.current?.close()
        } catch (error) {
            console.error('Session close error:', error)
        }

        sessionRef.current = null

        micStreamRef.current?.getTracks().forEach(track => track.stop())
        micStreamRef.current = null

        try {
            processorRef.current?.disconnect()
            sourceRef.current?.disconnect()
            silentGainRef.current?.disconnect()
        } catch (error) {
            console.error('Audio disconnect error:', error)
        }

        processorRef.current = null
        sourceRef.current = null
        silentGainRef.current = null

        inputContextRef.current?.close().catch(() => {})
        outputContextRef.current?.close().catch(() => {})

        inputContextRef.current = null
        outputContextRef.current = null

        stopPlayback()
    }

    const handleBack = () => {
        if (saving) return

        const interviewRunning = [
            'connecting',
            'listening',
            'thinking',
            'speaking'
        ].includes(status)

        if (interviewRunning) {
            const shouldLeave = window.confirm(
                'Are you sure you want to leave this interview? Your current conversation will not be evaluated or saved.'
            )

            if (!shouldLeave) return
        }

        cleanupVoice()
        onBack?.()
    }

    const floatToBase64PCM = (floatData, inputSampleRate) => {
        const targetSampleRate = 16000
        const ratio = inputSampleRate / targetSampleRate
        const outputLength = Math.floor(floatData.length / ratio)

        const pcmData = new Int16Array(outputLength)

        for (let i = 0; i < outputLength; i++) {
            const position = i * ratio
            const index = Math.floor(position)
            const fraction = position - index

            const first = floatData[index] || 0
            const second = floatData[
                Math.min(index + 1, floatData.length - 1)
                ] || 0

            const sample = first + (second - first) * fraction
            const clamped = Math.max(-1, Math.min(1, sample))

            pcmData[i] = clamped < 0
                ? clamped * 32768
                : clamped * 32767
        }

        const bytes = new Uint8Array(pcmData.buffer)
        let binary = ''

        for (let i = 0; i < bytes.length; i++) {
            binary += String.fromCharCode(bytes[i])
        }

        return btoa(binary)
    }

    const playAudioChunk = (base64Audio, mimeType) => {
        const context = outputContextRef.current

        if (!context || !base64Audio) return

        try {
            const binary = atob(base64Audio)
            const bytes = new Uint8Array(binary.length)

            for (let i = 0; i < binary.length; i++) {
                bytes[i] = binary.charCodeAt(i)
            }

            const pcmData = new Int16Array(bytes.buffer)
            const sampleRateMatch = mimeType?.match(/rate=(\d+)/)
            const sampleRate = sampleRateMatch
                ? Number(sampleRateMatch[1])
                : 24000

            const audioBuffer = context.createBuffer(
                1,
                pcmData.length,
                sampleRate
            )

            const channelData = audioBuffer.getChannelData(0)

            for (let i = 0; i < pcmData.length; i++) {
                channelData[i] = pcmData[i] / 32768
            }

            const source = context.createBufferSource()
            source.buffer = audioBuffer
            source.connect(context.destination)

            const startTime = Math.max(
                context.currentTime,
                nextPlaybackTimeRef.current
            )

            source.start(startTime)

            nextPlaybackTimeRef.current =
                startTime + audioBuffer.duration

            playbackSourcesRef.current.push(source)

            source.onended = () => {
                playbackSourcesRef.current =
                    playbackSourcesRef.current.filter(
                        item => item !== source
                    )
            }
        } catch (error) {
            console.error('Audio playback error:', error)
        }
    }

    const startMicrophone = async (session) => {
        const stream = await navigator.mediaDevices.getUserMedia({
            audio: {
                channelCount: 1,
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true
            }
        })

        micStreamRef.current = stream

        const inputContext = new AudioContext()
        inputContextRef.current = inputContext

        await inputContext.resume()

        const source = inputContext.createMediaStreamSource(stream)
        sourceRef.current = source

        const processor = inputContext.createScriptProcessor(
            4096,
            1,
            1
        )

        processorRef.current = processor

        const silentGain = inputContext.createGain()
        silentGain.gain.value = 0
        silentGainRef.current = silentGain

        processor.onaudioprocess = (event) => {
            if (!sessionRef.current || mutedRef.current) return

            const inputData = event.inputBuffer.getChannelData(0)

            const base64Audio = floatToBase64PCM(
                inputData,
                inputContext.sampleRate
            )

            try {
                session.sendRealtimeInput({
                    audio: {
                        data: base64Audio,
                        mimeType: 'audio/pcm;rate=16000'
                    }
                })
            } catch (error) {
                console.error('Microphone streaming error:', error)
            }
        }

        source.connect(processor)
        processor.connect(silentGain)
        silentGain.connect(inputContext.destination)
    }

    const handleMessage = (message) => {
        if (!mountedRef.current) return

        const serverContent = message.serverContent

        if (!serverContent) return

        if (serverContent.interrupted) {
            stopPlayback()
            setStatus('listening')
        }

        if (serverContent.inputTranscription?.text) {
            addTranscript(
                'You',
                serverContent.inputTranscription.text
            )
            setStatus('thinking')
        }

        if (serverContent.outputTranscription?.text) {
            addTranscript(
                'AI Interviewer',
                serverContent.outputTranscription.text
            )
        }

        const parts = serverContent.modelTurn?.parts || []

        parts.forEach(part => {
            if (part.inlineData?.data) {
                playAudioChunk(
                    part.inlineData.data,
                    part.inlineData.mimeType
                )
                setStatus('speaking')
            }
        })

        if (serverContent.turnComplete) {
            setStatus('listening')
        }
    }

    const startInterview = async () => {
        try {
            setError('')
            setStatus('connecting')

            const accessToken = sessionStorage.getItem('accessToken')

            if (!accessToken) {
                throw new Error(
                    'Please login again to start the voice interview.'
                )
            }

            if (!navigator.mediaDevices?.getUserMedia) {
                throw new Error(
                    'Microphone is not supported in this browser.'
                )
            }

            const tokenResponse = await fetch(
                `${API_BASE_URL}/voice/token`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'application/json'
                    }
                }
            )

            const tokenData = await tokenResponse.json()

            if (!tokenResponse.ok || !tokenData.token) {
                throw new Error(
                    tokenData.message ||
                    tokenData.error ||
                    'Unable to generate voice session token.'
                )
            }

            const outputContext = new AudioContext()
            outputContextRef.current = outputContext

            await outputContext.resume()

            const ai = new GoogleGenAI({
                apiKey: tokenData.token,
                httpOptions: {
                    apiVersion: 'v1alpha'
                }
            })

            const systemInstruction = `
You are a professional and friendly AI interviewer conducting a real-time voice mock interview.

Candidate role: ${interview?.role || 'Software Developer'}
Interview type: ${interview?.interviewType || 'Technical'}
Difficulty: ${interview?.difficulty || 'Medium'}
Experience: ${interview?.experienceYears ?? interview?.experienceLevel ?? 'Not specified'}

This is a completely OPEN-ENDED interview.
There is NO fixed number of questions and NO fixed time limit.
Do not follow any pre-generated question list.

Your responsibilities:

1. Start by greeting the candidate and asking for a brief introduction.
2. Ask one relevant question at a time.
3. Listen carefully to the candidate's complete spoken answer.
4. Ask natural follow-up questions based on what the candidate says.
5. Explore the candidate's knowledge, reasoning and practical experience.
6. Adapt the difficulty based on the quality of their answers.
7. Avoid repeating questions.
8. Keep the conversation focused on the selected role and interview type.
9. Do not reveal scores or evaluations during the interview.
10. Do not rush the candidate.
11. Conduct the conversation naturally, like a real human interviewer.
12. Decide yourself when enough topics have been explored.
13. When the interview has covered enough meaningful areas, naturally conclude the interview and clearly tell the candidate that it has ended.
14. Speak in clear, natural English unless the candidate prefers another language.

Never mention a planned question count.
Never force the interview to stop after a particular number of questions.
`

            const session = await ai.live.connect({
                model: MODEL,
                config: {
                    responseModalities: ['AUDIO'],
                    systemInstruction,
                    inputAudioTranscription: {},
                    outputAudioTranscription: {},
                    speechConfig: {
                        voiceConfig: {
                            prebuiltVoiceConfig: {
                                voiceName: 'Kore'
                            }
                        }
                    }
                },
                callbacks: {
                    onopen: () => {
                        console.log('Gemini Live connected')
                    },
                    onmessage: handleMessage,
                    onerror: (event) => {
                        console.error('Gemini Live error:', event)

                        if (mountedRef.current) {
                            setError(
                                'Voice connection error. Please try again.'
                            )
                            setStatus('error')
                        }
                    },
                    onclose: (event) => {
                        console.log(
                            'Gemini Live closed:',
                            event?.reason
                        )

                        if (mountedRef.current && sessionRef.current) {
                            sessionRef.current = null
                            cleanupVoice()

                            setStatus(previous =>
                                previous === 'error'
                                    ? 'error'
                                    : 'ended'
                            )
                        }
                    }
                }
            })

            sessionRef.current = session

            await startMicrophone(session)

            if (!mountedRef.current) {
                cleanupVoice()
                return
            }

            setStatus('listening')

            session.sendClientContent({
                turns: [
                    {
                        role: 'user',
                        parts: [
                            {
                                text: 'Please begin the open-ended mock interview now. Greet me and ask your first question.'
                            }
                        ]
                    }
                ],
                turnComplete: true
            })
        } catch (error) {
            console.error('Voice interview start error:', error)

            cleanupVoice()

            if (mountedRef.current) {
                setStatus('error')
                setError(
                    error.message ||
                    'Unable to start voice interview. Check your microphone and try again.'
                )
            }
        }
    }

    const toggleMute = () => {
        const nextMuted = !mutedRef.current

        mutedRef.current = nextMuted
        setIsMuted(nextMuted)

        if (nextMuted) {
            try {
                sessionRef.current?.sendRealtimeInput({
                    audioStreamEnd: true
                })
            } catch (error) {
                console.error('Audio stream pause error:', error)
            }
        }
    }

    const endInterview = () => {
        cleanupVoice()
        setStatus('ended')
    }

    const handleFinish = async () => {
        if (saving) return

        if (!hasCandidateAnswers) {
            setError('')
            return
        }

        try {
            setSaving(true)
            setError('')

            const accessToken = sessionStorage.getItem('accessToken')

            if (!accessToken) {
                throw new Error('Please login again.')
            }

            if (!interview?.sessionId) {
                throw new Error('Interview session ID is missing.')
            }

            const response = await fetch(
                `${API_BASE_URL}/interview/voice/complete`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        sessionId: interview.sessionId,
                        transcript: transcript.map(message => ({
                            speaker: message.speaker,
                            text: message.text
                        }))
                    })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    data.error ||
                    'Unable to save voice interview.'
                )
            }

            cleanupVoice()

            alert(
                `Voice interview completed! ${data.evaluatedAnswers} answers evaluated and saved.`
            )

            onInterviewComplete()
        } catch (error) {
            console.error('Voice interview save error:', error)

            setError(
                error.message ||
                'Unable to save interview. Please try again.'
            )
        } finally {
            if (mountedRef.current) {
                setSaving(false)
            }
        }
    }

    const getStatusText = () => {
        if (status === 'connecting') return 'Connecting to AI interviewer...'
        if (status === 'speaking') return 'AI interviewer is speaking'
        if (status === 'thinking') return 'AI is thinking...'

        if (status === 'listening') {
            return isMuted
                ? 'Microphone muted'
                : 'Listening to your answer'
        }

        if (status === 'ended') return 'Interview ended'
        if (status === 'error') return 'Connection error'

        return 'Ready when you are'
    }

    const getHeaderStatus = () => {
        if (status === 'idle') return 'VOICE INTERVIEW'
        if (status === 'connecting') return 'CONNECTING'
        if (status === 'ended') return 'SESSION ENDED'
        if (status === 'error') return 'CONNECTION ERROR'

        return 'LIVE VOICE INTERVIEW'
    }

    return (
        <div className="voice-room">

            <header className="voice-header">
                <div className="voice-brand">
                    <div className="voice-brand-icon">M</div>
                    <span>MockMate <span>AI</span></span>
                </div>

                <div className="voice-header-actions">
                    <button
                        type="button"
                        className="voice-back-button"
                        onClick={handleBack}
                        disabled={saving}
                    >
                        ← Back to Dashboard
                    </button>

                    <div className={`voice-live-label ${status}`}>
                        <span></span>
                        {getHeaderStatus()}
                    </div>
                </div>
            </header>

            <main className="voice-content">

                <div className="voice-heading">
                    <span className="voice-eyebrow">
                        AI INTERVIEW STUDIO
                    </span>

                    <h1>
                        Speak with your <span>AI interviewer</span>
                    </h1>

                    <p>
                        Answer naturally. Your AI interviewer will listen,
                        ask questions and guide the conversation.
                    </p>
                </div>

                <section className="voice-interview-card">

                    <div className={`voice-orb ${status}`}>
                        <div className="voice-orb-inner">
                            <span>AI</span>
                        </div>
                    </div>

                    <h2>{getStatusText()}</h2>

                    <p className="voice-role">
                        {interview?.role || 'Software Developer'} ·
                        {' '}{interview?.interviewType || 'Technical'} Interview
                    </p>

                    {error && (
                        <div className="voice-error">
                            {error}
                        </div>
                    )}

                    {status === 'ended' && !hasCandidateAnswers && (
                        <div className="voice-empty-state">
                            <div className="voice-empty-icon">!</div>

                            <h3>No answers recorded</h3>

                            <p>
                                You ended this interview without answering
                                any questions. There is nothing to evaluate yet.
                            </p>

                            <button
                                type="button"
                                className="voice-empty-back-button"
                                onClick={handleBack}
                                disabled={saving}
                            >
                                ← Return to Dashboard
                            </button>
                        </div>
                    )}

                    <div className="voice-controls">

                        {status === 'idle' || status === 'error' ? (
                            <button
                                className="voice-start-button"
                                onClick={startInterview}
                            >
                                Start Voice Interview
                            </button>
                        ) : status === 'connecting' ? (
                            <button
                                className="voice-start-button"
                                disabled
                            >
                                Connecting...
                            </button>
                        ) : status === 'ended' && !hasCandidateAnswers ? (
                            null
                        ) : status === 'ended' ? (
                            <button
                                className="voice-start-button"
                                onClick={handleFinish}
                                disabled={saving}
                            >
                                {saving
                                    ? 'Evaluating & Saving...'
                                    : 'Finish & Save Interview'}
                            </button>
                        ) : (
                            <>
                                <button
                                    className={`voice-mute-button ${
                                        isMuted ? 'muted' : ''
                                    }`}
                                    onClick={toggleMute}
                                    aria-pressed={isMuted}
                                >
                                    {isMuted
                                        ? 'Unmute microphone'
                                        : 'Mute microphone'}
                                </button>

                                <button
                                    className="voice-end-button"
                                    onClick={endInterview}
                                >
                                    End Interview
                                </button>
                            </>
                        )}

                    </div>

                    <p className="voice-hint">
                        This is an open-ended interview. There is no fixed
                        question count or time limit. You can end it whenever
                        you are ready.
                    </p>

                </section>

                <section className="voice-transcript-card">

                    <div className="voice-transcript-heading">
                        <div>
                            <h2>Conversation</h2>
                            <p>Your live interview transcript</p>
                        </div>

                        <span>{transcript.length} messages</span>
                    </div>

                    <div className="voice-transcript-list">

                        {transcript.length === 0 ? (
                            <div className="voice-transcript-empty">
                                Your conversation will appear here when
                                the interview starts.
                            </div>
                        ) : (
                            transcript.map(message => (
                                <div
                                    className={`voice-message ${
                                        message.speaker === 'You'
                                            ? 'candidate'
                                            : 'interviewer'
                                    }`}
                                    key={message.id}
                                >
                                    <strong>{message.speaker}</strong>
                                    <p>{message.text}</p>
                                </div>
                            ))
                        )}

                    </div>

                </section>

            </main>
        </div>
    )
}

export default VoiceInterviewRoom

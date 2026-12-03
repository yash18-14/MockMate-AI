
import { useState } from 'react'
import API_BASE_URL from '../api'
import './NewInterview.css'

function NewInterview({ onBack, onInterviewStart }) {
    const [formData, setFormData] = useState({
        role: '',
        interviewType: 'Technical',
        customInterviewType: '',
        experienceYears: '',
        difficulty: 'Medium',
        totalQuestions: 10,
    })

    const [interviewMode, setInterviewMode] = useState('text')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleChange = (event) => {
        const { name, value } = event.target

        setFormData(previous => ({
            ...previous,
            [name]: name === 'totalQuestions'
                ? Number(value)
                : value,
        }))
    }

    const handleExperienceChange = (event) => {
        const value = event.target.value

        // Allow only digits
        if (!/^\d*$/.test(value)) {
            return
        }

        // Allow the input to become empty
        if (value === '') {
            setFormData(previous => ({
                ...previous,
                experienceYears: '',
            }))
            return
        }

        // Normalize leading zeros
        const normalizedValue = String(Number(value))
        const numericValue = Number(normalizedValue)

        // Maximum experience: 50 years
        if (numericValue > 50) {
            return
        }

        setFormData(previous => ({
            ...previous,
            experienceYears: normalizedValue,
        }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        setLoading(true)
        setError('')

        try {
            const accessToken = sessionStorage.getItem('accessToken')

            if (!accessToken) {
                throw new Error('Session expired. Please login again.')
            }

            if (!formData.role.trim()) {
                throw new Error('Please enter your job role.')
            }

            if (
                formData.interviewType === 'Other' &&
                !formData.customInterviewType.trim()
            ) {
                throw new Error('Please enter your custom interview type.')
            }

            const experienceYears = Number(
                formData.experienceYears || 0
            )

            if (
                !Number.isInteger(experienceYears) ||
                experienceYears < 0 ||
                experienceYears > 50
            ) {
                throw new Error(
                    'Experience must be between 0 and 50 years.'
                )
            }

            const selectedInterviewType =
                formData.interviewType === 'Other'
                    ? formData.customInterviewType.trim()
                    : formData.interviewType

            const requestData = {
                role: formData.role.trim(),
                interviewType: selectedInterviewType,
                experienceYears,
                difficulty: formData.difficulty,
                totalQuestions: interviewMode === 'voice'
                    ? 1
                    : formData.totalQuestions,
            }

            const response = await fetch(
                `${API_BASE_URL}/interview/start`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${accessToken}`,
                    },
                    body: JSON.stringify(requestData),
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    data.error ||
                    'Failed to start interview.'
                )
            }

            if (!data.sessionId || !Array.isArray(data.questions)) {
                throw new Error(
                    'Invalid interview response from server.'
                )
            }

            console.log('Interview started:', data)

            if (onInterviewStart) {
                onInterviewStart({
                    ...data,
                    interviewMode,
                })
            }

        } catch (err) {
            console.error('Start interview error:', err)
            setError(err.message || 'Something went wrong.')

        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="new-interview-page">

            <button
                className="back-button"
                type="button"
                onClick={onBack}
            >
                ← Back to Dashboard
            </button>

            <div className="interview-page-heading">
                <span className="page-eyebrow">
                    AI POWERED EXPERIENCE
                </span>

                <h1>Start Your Interview</h1>

                <p>
                    Customize your mock interview and get ready to practice
                    with your personal AI interviewer.
                </p>
            </div>

            <div className="interview-form-layout">

                <form
                    className="interview-form-card"
                    onSubmit={handleSubmit}
                >

                    <div className="form-card-heading">
                        <div>
                            <h2>Interview Preferences</h2>
                            <p>Configure your interview session below.</p>
                        </div>

                        <span className="form-step">01 / 01</span>
                    </div>

                    <div className="form-divider"></div>

                    {/* Interview Mode */}

                    <div className="form-group">
                        <label>Choose Interview Mode</label>

                        <div className="difficulty-options interview-mode-options">

                            <button
                                type="button"
                                className={`difficulty-option ${
                                    interviewMode === 'text' ? 'selected' : ''
                                }`}
                                onClick={() => setInterviewMode('text')}
                            >
                                Text Interview
                            </button>

                            <button
                                type="button"
                                className={`difficulty-option ${
                                    interviewMode === 'voice' ? 'selected' : ''
                                }`}
                                onClick={() => setInterviewMode('voice')}
                            >
                                Voice Interview
                            </button>

                        </div>

                        <small>
                            {interviewMode === 'voice'
                                ? 'Talk naturally with your AI interviewer. The conversation is open-ended with no fixed question count.'
                                : 'Read questions and type your answers. You can choose how many questions to practice.'
                            }
                        </small>
                    </div>

                    {/* Job Role */}

                    <div className="form-group">
                        <label htmlFor="role">Job Role</label>

                        <input
                            id="role"
                            name="role"
                            type="text"
                            placeholder="e.g. Java Developer"
                            value={formData.role}
                            onChange={handleChange}
                            required
                        />

                        <small>
                            Enter the position you are preparing for.
                        </small>
                    </div>

                    {/* Interview Type */}

                    <div className="form-group">
                        <label htmlFor="interviewType">
                            Interview Type
                        </label>

                        <select
                            id="interviewType"
                            name="interviewType"
                            value={formData.interviewType}
                            onChange={handleChange}
                        >
                            <option value="Technical">Technical</option>
                            <option value="HR">HR</option>
                            <option value="Behavioral">Behavioral</option>
                            <option value="Other">Other</option>
                        </select>

                        {formData.interviewType === 'Other' && (
                            <div className="custom-interview-type">
                                <input
                                    type="text"
                                    name="customInterviewType"
                                    placeholder="Enter your interview type"
                                    value={formData.customInterviewType}
                                    onChange={handleChange}
                                    required
                                />

                                <small>
                                    Enter the type of interview you want to practice.
                                </small>
                            </div>
                        )}
                    </div>

                    {/* Experience */}

                    <div className="form-group">
                        <label htmlFor="experienceYears">
                            Experience (Years)
                        </label>

                        <input
                            id="experienceYears"
                            name="experienceYears"
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            maxLength={2}
                            placeholder="e.g. 0"
                            value={formData.experienceYears}
                            onChange={handleExperienceChange}
                        />

                        <small>
                            For freshers, enter 0 years.
                        </small>

                        <small>
                            Enter a value between 0 and 50 years.
                        </small>
                    </div>

                    {/* Difficulty */}

                    <div className="form-group">
                        <label>Difficulty Level</label>

                        <div className="difficulty-options">

                            {['Easy', 'Medium', 'Hard'].map((level) => (
                                <button
                                    key={level}
                                    type="button"
                                    className={`difficulty-option ${
                                        formData.difficulty === level
                                            ? 'selected'
                                            : ''
                                    }`}
                                    onClick={() =>
                                        setFormData(previous => ({
                                            ...previous,
                                            difficulty: level,
                                        }))
                                    }
                                >
                                    {level}
                                </button>
                            ))}

                        </div>
                    </div>

                    {/* Question Count */}

                    {interviewMode === 'text' && (
                        <div className="form-group">
                            <label htmlFor="totalQuestions">
                                Number of Questions
                            </label>

                            <select
                                id="totalQuestions"
                                name="totalQuestions"
                                value={formData.totalQuestions}
                                onChange={handleChange}
                            >
                                <option value={5}>5 Questions</option>
                                <option value={10}>10 Questions</option>
                                <option value={15}>15 Questions</option>
                                <option value={20}>20 Questions</option>
                            </select>
                        </div>
                    )}

                    {/* Voice Mode Note */}

                    {interviewMode === 'voice' && (
                        <div className="form-group">
                            <div className="voice-mode-note">
                                <strong>Open-ended Voice Interview</strong>

                                <small>
                                    Your AI interviewer will decide the
                                    questions and follow-ups naturally.
                                    Continue until you are ready to finish.
                                </small>
                            </div>
                        </div>
                    )}

                    {/* Error */}

                    {error && (
                        <p className="interview-form-error">
                            {error}
                        </p>
                    )}

                    {/* Submit */}

                    <button
                        className="start-interview-button"
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? 'Preparing Interview...'
                            : interviewMode === 'voice'
                                ? 'Start Your Voice Interview'
                                : 'Start Your Interview'
                        }

                        {!loading && <span> →</span>}
                    </button>

                </form>

                {/* Information Card */}

                <aside className="interview-info-card">

                    <div className="info-illustration">
                        <div className="info-orbit orbit-one"></div>
                        <div className="info-orbit orbit-two"></div>
                        <div className="info-ai-icon">AI</div>
                        <span className="info-sparkle">✦</span>
                    </div>

                    <span className="info-label">
                        YOUR AI INTERVIEWER
                    </span>

                    <h2>
                        Practice smarter.
                        <br />
                        Perform better.
                    </h2>

                    <p>
                        Get personalized interview questions based on your
                        role, experience and selected difficulty.
                    </p>

                    <div className="info-feature">
                        <span>✓</span> Role-specific questions
                    </div>

                    <div className="info-feature">
                        <span>✓</span> AI-powered answer evaluation
                    </div>

                    <div className="info-feature">
                        <span>✓</span> Performance insights
                    </div>

                </aside>

            </div>

        </div>
    )
}

export default NewInterview

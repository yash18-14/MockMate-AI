
import { useState } from 'react'
import API_BASE_URL from '../api'
import './SmartPractice.css'

function SmartPractice({
                           practiceTopic,
                           practiceTaskId,
                           onPracticeComplete,
                           onBack
                       }) {
    const [difficulty, setDifficulty] = useState('Medium')
    const [totalQuestions, setTotalQuestions] = useState(5)
    const [session, setSession] = useState(null)
    const [currentIndex, setCurrentIndex] = useState(0)
    const [answer, setAnswer] = useState('')
    const [evaluation, setEvaluation] = useState(null)
    const [results, setResults] = useState([])
    const [summary, setSummary] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const startPractice = async () => {
        setLoading(true)
        setError('')

        try {
            const response = await fetch(
                `${API_BASE_URL}/interview/practice/start`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${sessionStorage.getItem('accessToken')}`
                    },
                    body: JSON.stringify({
                        topic: practiceTopic,
                        difficulty,
                        totalQuestions
                    })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to start practice.'
                )
            }

            if (!Array.isArray(data.questions) || data.questions.length === 0) {
                throw new Error(
                    'No practice questions were generated. Please try again.'
                )
            }

            setSession(data)
            setCurrentIndex(0)
            setAnswer('')
            setResults([])
            setEvaluation(null)
            setSummary(null)

        } catch (err) {
            setError(err.message || 'Unable to start practice.')
        } finally {
            setLoading(false)
        }
    }

    const submitAnswer = async () => {
        if (!answer.trim() || loading) return

        setLoading(true)
        setError('')

        try {
            const response = await fetch(
                `${API_BASE_URL}/interview/practice/evaluate`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${sessionStorage.getItem('accessToken')}`
                    },
                    body: JSON.stringify({
                        sessionId: session.sessionId,
                        questionNumber: session.questions[currentIndex].questionNumber,
                        answer: answer.trim()
                    })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to evaluate answer.'
                )
            }

            setEvaluation(data)
            setResults(previous => [...previous, data])

        } catch (err) {
            setError(err.message || 'Unable to evaluate answer.')
        } finally {
            setLoading(false)
        }
    }

    const nextQuestion = async () => {
        if (currentIndex + 1 < session.questions.length) {
            setCurrentIndex(previous => previous + 1)
            setAnswer('')
            setEvaluation(null)
            setError('')
            return
        }

        await fetchSummary()
    }

    const fetchSummary = async () => {
        setLoading(true)
        setError('')

        try {
            const response = await fetch(
                `${API_BASE_URL}/interview/practice/${session.sessionId}/summary`,
                {
                    headers: {
                        Authorization: `Bearer ${sessionStorage.getItem('accessToken')}`
                    }
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to load practice summary.'
                )
            }

            setSummary(data)

            // Mark the linked roadmap task as completed
            // only after the final practice summary loads successfully.
            if (practiceTaskId && onPracticeComplete) {
                await onPracticeComplete(practiceTaskId)
            }

        } catch (err) {
            setError(err.message || 'Unable to load practice summary.')
        } finally {
            setLoading(false)
        }
    }

    if (summary) {
        const averageScore = Number(summary.averageScore) || 0
        const safeAverageScore = Math.min(10, Math.max(0, averageScore))

        const summaryAnswers = Array.isArray(summary.answers)
            ? summary.answers
            : []

        return (
            <section className="smart-practice-page">
                <button className="practice-back" onClick={onBack}>
                    ← Back to Performance
                </button>

                <div className="practice-summary">
                    <span className="practice-eyebrow">
                        PRACTICE COMPLETED
                    </span>

                    <h1>Great work!</h1>

                    <p>
                        {summary.topic || practiceTopic} · {summary.difficulty || difficulty}
                    </p>

                    <div className="practice-score">
                        <strong>{safeAverageScore.toFixed(1)}</strong>
                        <span>/ 10 Average Score</span>
                    </div>

                    <div className="practice-summary-stats">
                        <div>
                            <strong>
                                {summary.answeredQuestions ?? results.length}
                            </strong>
                            <span>Answered</span>
                        </div>

                        <div>
                            <strong>
                                {summary.totalQuestions ?? session.questions.length}
                            </strong>
                            <span>Total Questions</span>
                        </div>
                    </div>

                    <div className="practice-results">
                        <h2>Answer Review</h2>

                        {summaryAnswers.length > 0 ? (
                            summaryAnswers.map((item, index) => (
                                <article key={item.questionNumber ?? index}>
                                    <div className="practice-result-heading">
                                        <h3>
                                            Question {item.questionNumber ?? index + 1}
                                        </h3>

                                        <strong>
                                            {Number(item.score) || 0}/10
                                        </strong>
                                    </div>

                                    <p>
                                        {item.questionText || 'Question not available'}
                                    </p>

                                    <div>
                                        <strong>Your Answer</strong>
                                        <p>
                                            {item.candidateAnswer || 'Not available'}
                                        </p>
                                    </div>

                                    <div>
                                        <strong>AI Feedback</strong>
                                        <p>
                                            {item.feedback || 'No feedback available'}
                                        </p>
                                    </div>

                                    <div>
                                        <strong>Suggestion</strong>
                                        <p>
                                            {item.suggestion || 'No suggestion available'}
                                        </p>
                                    </div>
                                </article>
                            ))
                        ) : (
                            <p>No answer review is available.</p>
                        )}
                    </div>

                    <button className="practice-primary" onClick={onBack}>
                        Return to Performance →
                    </button>
                </div>
            </section>
        )
    }

    if (!session) {
        return (
            <section className="smart-practice-page">
                <button className="practice-back" onClick={onBack}>
                    ← Back to Performance
                </button>

                <div className="practice-setup">
                    <span className="practice-eyebrow">
                        AI POWERED LEARNING
                    </span>

                    <h1>Smart Practice Mode</h1>

                    <p>
                        Focus on one topic and improve through personalized AI feedback.
                    </p>

                    <div className="practice-topic">
                        <span>YOUR SELECTED TOPIC</span>
                        <h2>{practiceTopic || 'Selected Topic'}</h2>
                    </div>

                    <label>Difficulty</label>

                    <select
                        value={difficulty}
                        onChange={e => setDifficulty(e.target.value)}
                    >
                        <option>Easy</option>
                        <option>Medium</option>
                        <option>Hard</option>
                    </select>

                    <label>Number of Questions</label>

                    <select
                        value={totalQuestions}
                        onChange={e => setTotalQuestions(Number(e.target.value))}
                    >
                        <option value={3}>3 Questions</option>
                        <option value={5}>5 Questions</option>
                        <option value={10}>10 Questions</option>
                    </select>

                    {error && (
                        <p className="practice-error">{error}</p>
                    )}

                    <button
                        className="practice-primary"
                        onClick={startPractice}
                        disabled={loading}
                    >
                        {loading
                            ? 'Generating Questions...'
                            : 'Generate AI Questions →'}
                    </button>
                </div>
            </section>
        )
    }

    const questions = Array.isArray(session.questions)
        ? session.questions
        : []

    const question = questions[currentIndex]

    if (!question) {
        return (
            <section className="smart-practice-page">
                <div className="practice-question-card">
                    <h2>Practice session unavailable</h2>
                    <p>Unable to load the current question.</p>

                    <button className="practice-primary" onClick={onBack}>
                        Back to Performance
                    </button>
                </div>
            </section>
        )
    }

    return (
        <section className="smart-practice-page">
            <button className="practice-back" onClick={onBack}>
                ← Exit Practice
            </button>

            <div className="practice-question-card">
                <span className="practice-eyebrow">
                    {practiceTopic} · {difficulty}
                </span>

                <div className="practice-question-progress">
                    Question {currentIndex + 1} of {questions.length}
                </div>

                <div className="practice-progress-track">
                    <div
                        style={{
                            width: `${((currentIndex + 1) / questions.length) * 100}%`
                        }}
                    />
                </div>

                <h1>{question.questionText}</h1>

                {!evaluation ? (
                    <>
                        <textarea
                            value={answer}
                            onChange={e => setAnswer(e.target.value)}
                            placeholder="Write your answer here..."
                            rows={7}
                        />

                        {error && (
                            <p className="practice-error">{error}</p>
                        )}

                        <button
                            className="practice-primary"
                            onClick={submitAnswer}
                            disabled={loading || !answer.trim()}
                        >
                            {loading
                                ? 'Evaluating Answer...'
                                : 'Submit Answer →'}
                        </button>
                    </>
                ) : (
                    <div className="practice-evaluation">
                        <div className="practice-evaluation-score">
                            {Number(evaluation.score) || 0}/10
                        </div>

                        <h2>AI Feedback</h2>
                        <p>
                            {evaluation.feedback || 'No feedback available.'}
                        </p>

                        <h3>How to improve</h3>
                        <p>
                            {evaluation.suggestion || 'Keep practising to improve your answer.'}
                        </p>

                        {error && (
                            <p className="practice-error">{error}</p>
                        )}

                        <button
                            className="practice-primary"
                            onClick={nextQuestion}
                            disabled={loading}
                        >
                            {loading
                                ? 'Loading...'
                                : currentIndex + 1 === questions.length
                                    ? 'View Final Results →'
                                    : 'Next Question →'}
                        </button>
                    </div>
                )}
            </div>
        </section>
    )
}

export default SmartPractice

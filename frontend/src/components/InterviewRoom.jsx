
import { useState } from 'react'
import API_BASE_URL from '../api'
import './InterviewRoom.css'

function InterviewRoom({ interview, onInterviewComplete }) {
    const questions = interview?.questions || []
    const totalQuestions = questions.length

    const [answeredQuestionNumbers, setAnsweredQuestionNumbers] = useState(
        () => (interview?.evaluations || []).map((item) => item.questionNumber)
    )

    const findNextUnansweredIndex = (answeredNumbers, startIndex = 0) => {
        return questions.findIndex(
            (question, index) =>
                index >= startIndex &&
                !answeredNumbers.includes(question.questionNumber)
        )
    }

    const [currentIndex, setCurrentIndex] = useState(() => {
        const previousAnswers = (interview?.evaluations || []).map(
            (item) => item.questionNumber
        )

        const firstUnanswered = questions.findIndex(
            (question) => !previousAnswers.includes(question.questionNumber)
        )

        return firstUnanswered === -1 ? questions.length : firstUnanswered
    })

    const [answer, setAnswer] = useState('')
    const [evaluation, setEvaluation] = useState(null)
    const [loading, setLoading] = useState(false)
    const [completing, setCompleting] = useState(false)
    const [error, setError] = useState('')

    const currentQuestion = questions[currentIndex]
    const allQuestionsAnswered =
        totalQuestions > 0 &&
        answeredQuestionNumbers.length >= totalQuestions

    const handleSubmitAnswer = async () => {
        if (!answer.trim()) {
            setError('Please write your answer before submitting.')
            return
        }

        setLoading(true)
        setError('')

        try {
            const accessToken = sessionStorage.getItem('accessToken')

            const response = await fetch(
                `${API_BASE_URL}/interview/evaluate`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${accessToken}`,
                    },
                    body: JSON.stringify({
                        questionNumber: currentQuestion.questionNumber,
                        answer: answer.trim(),
                        questionText: currentQuestion.questionText,
                        sessionId: interview.sessionId,
                    }),
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message || data.error || 'Answer evaluation failed.'
                )
            }

            setEvaluation(data)

            setAnsweredQuestionNumbers((previous) => {
                if (previous.includes(currentQuestion.questionNumber)) {
                    return previous
                }

                return [...previous, currentQuestion.questionNumber]
            })

        } catch (err) {
            console.error('Answer evaluation error:', err)
            setError(err.message || 'Something went wrong.')
        } finally {
            setLoading(false)
        }
    }

    const handleNextQuestion = () => {
        const nextIndex = findNextUnansweredIndex(
            answeredQuestionNumbers,
            currentIndex + 1
        )

        if (nextIndex !== -1) {
            setCurrentIndex(nextIndex)
            setAnswer('')
            setEvaluation(null)
            setError('')
        }
    }

    const handleCompleteInterview = async () => {
        setCompleting(true)
        setError('')

        try {
            const accessToken = sessionStorage.getItem('accessToken')

            const response = await fetch(
                `${API_BASE_URL}/interview/${interview.sessionId}/complete`,
                {
                    method: 'PATCH',
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                }
            )

            if (!response.ok) {
                const message = await response.text()
                throw new Error(message || 'Could not complete interview.')
            }

            if (onInterviewComplete) {
                onInterviewComplete()
            }

        } catch (err) {
            console.error('Interview completion error:', err)
            setError(err.message || 'Could not complete interview.')
        } finally {
            setCompleting(false)
        }
    }

    if (totalQuestions === 0) {
        return (
            <div className="interview-room">
                No interview questions found.
            </div>
        )
    }

    const progressPercentage =
        (answeredQuestionNumbers.length / totalQuestions) * 100

    return (
        <div className="interview-room">
            <header className="room-header">
                <button
                    className="room-back-button"
                    onClick={onInterviewComplete}
                >
                    ← Exit Interview
                </button>

                <div className="room-brand">
                    <span className="room-brand-icon">M</span>
                    MockMate AI
                </div>

                <span className="room-type">
                    {interview.role}
                </span>
            </header>

            <main className="room-content">
                <div className="room-heading">
                    <span className="room-eyebrow">AI MOCK INTERVIEW</span>
                    <h1>
                        {interview.resumeMode
                            ? 'Continue Your Interview'
                            : 'Your Interview Session'}
                    </h1>
                    <p>
                        Think clearly, answer confidently, and show what you know.
                    </p>
                </div>

                <div className="room-progress-card">
                    <div className="room-progress-info">
                        <span>Interview Progress</span>
                        <strong>
                            {answeredQuestionNumbers.length} / {totalQuestions}
                        </strong>
                    </div>

                    <div className="room-progress-track">
                        <div
                            className="room-progress-fill"
                            style={{
                                width: `${progressPercentage}%`
                            }}
                        />
                    </div>

                    <div className="room-progress-label">
                        {answeredQuestionNumbers.length} of {totalQuestions} questions completed
                    </div>
                </div>

                {allQuestionsAnswered ? (
                    <section className="room-question-card">
                        <div className="room-heading">
                            <span className="room-eyebrow">ALL QUESTIONS COMPLETED</span>
                            <h1>Great work! 🎉</h1>
                            <p>
                                You have answered all questions in this interview.
                                Complete your session to view your performance.
                            </p>
                        </div>

                        <button
                            className="room-submit-button"
                            onClick={handleCompleteInterview}
                            disabled={completing}
                        >
                            {completing
                                ? 'Completing Interview...'
                                : 'Complete Interview ✓'}
                        </button>

                        {error && (
                            <p className="room-error">{error}</p>
                        )}
                    </section>
                ) : currentQuestion && (
                    <section className="room-question-card">
                        <div className="room-question-top">
                            <span className="room-question-number">
                                QUESTION {currentQuestion.questionNumber}
                            </span>
                            <span className="room-ai-badge">
                                ✦ AI INTERVIEWER
                            </span>
                        </div>

                        <h2>{currentQuestion.questionText}</h2>

                        {!evaluation ? (
                            <>
                                <label htmlFor="candidate-answer">
                                    Your Answer
                                </label>

                                <textarea
                                    id="candidate-answer"
                                    value={answer}
                                    onChange={(event) => setAnswer(event.target.value)}
                                    placeholder="Write your answer here. Explain your thought process clearly..."
                                    rows={8}
                                    disabled={loading}
                                />

                                <div className="room-answer-footer">
                                    <span>Write a clear and structured answer.</span>
                                    <span>{answer.length} characters</span>
                                </div>

                                <button
                                    className="room-submit-button"
                                    onClick={handleSubmitAnswer}
                                    disabled={loading || !answer.trim()}
                                >
                                    {loading
                                        ? 'Evaluating Answer...'
                                        : 'Submit Answer →'}
                                </button>
                            </>
                        ) : (
                            <div className="room-evaluation">
                                <div className="room-score">
                                    <span>YOUR SCORE</span>
                                    <strong>
                                        {evaluation.score}
                                        <small>/10</small>
                                    </strong>
                                </div>

                                <div className="room-feedback">
                                    <h3>✦ AI Feedback</h3>
                                    <p>{evaluation.feedback}</p>
                                </div>

                                <div className="room-suggestion">
                                    <h3>↗ Improvement Suggestion</h3>
                                    <p>{evaluation.suggestion}</p>
                                </div>

                                {findNextUnansweredIndex(
                                    answeredQuestionNumbers,
                                    currentIndex + 1
                                ) !== -1 ? (
                                    <button
                                        className="room-submit-button"
                                        onClick={handleNextQuestion}
                                    >
                                        Next Question →
                                    </button>
                                ) : (
                                    <button
                                        className="room-submit-button"
                                        onClick={handleCompleteInterview}
                                        disabled={completing}
                                    >
                                        {completing
                                            ? 'Completing Interview...'
                                            : 'Complete Interview ✓'}
                                    </button>
                                )}
                            </div>
                        )}

                        {error && (
                            <p className="room-error">{error}</p>
                        )}
                    </section>
                )}
            </main>
        </div>
    )
}

export default InterviewRoom

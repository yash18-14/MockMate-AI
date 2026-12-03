
    import { useEffect, useState } from 'react'
    import API_BASE_URL from '../api'
    import './InterviewDetails.css'

    function InterviewDetails({ interview, onBack }) {
        const [answers, setAnswers] = useState([])
        const [loading, setLoading] = useState(true)
        const [error, setError] = useState('')
        const [expandedQuestions, setExpandedQuestions] = useState([])

        useEffect(() => {
            let isMounted = true

            const fetchDetails = async () => {
                try {
                    setLoading(true)
                    setError('')
                    setAnswers([])
                    setExpandedQuestions([])

                    const accessToken = sessionStorage.getItem('accessToken')

                    const response = await fetch(
                        `${API_BASE_URL}/interview/${interview.sessionId}/details`,
                        {
                            method: 'GET',
                            headers: {
                                Authorization: `Bearer ${accessToken}`,
                            },
                        }
                    )

                    if (!response.ok) {
                        throw new Error('Unable to fetch interview details.')
                    }

                    const data = await response.json()

                    if (isMounted) {
                        setAnswers(Array.isArray(data) ? data : [])
                    }
                } catch (err) {
                    if (isMounted) {
                        setError(err.message)
                    }
                } finally {
                    if (isMounted) {
                        setLoading(false)
                    }
                }
            }

            if (interview?.sessionId) {
                fetchDetails()
            } else {
                setLoading(false)
                setError('Interview information is unavailable.')
            }

            return () => {
                isMounted = false
            }
        }, [interview?.sessionId])

        const totalQuestions = answers.length

        const averageScore = totalQuestions > 0
            ? answers.reduce(
            (total, answer) => total + (Number(answer.score) || 0),
            0
        ) / totalQuestions
            : 0

        const overallScore = Math.round(averageScore * 10)

        const strongestAnswer = answers.length > 0
            ? answers.reduce((best, current) =>
                Number(current.score || 0) > Number(best.score || 0)
                    ? current
                    : best
            )
            : null

        const weakestAnswer = answers.length > 0
            ? answers.reduce((worst, current) =>
                Number(current.score || 0) < Number(worst.score || 0)
                    ? current
                    : worst
            )
            : null

        const scoreDistribution = {
            excellent: answers.filter(
                answer => Number(answer.score) >= 8
            ).length,

            good: answers.filter(
                answer => Number(answer.score) >= 6 && Number(answer.score) < 8
            ).length,

            needsWork: answers.filter(
                answer => Number(answer.score) < 6
            ).length
        }

        const getScoreClass = (score) => {
            const value = Number(score) || 0

            if (value >= 8) return 'score-excellent'
            if (value >= 6) return 'score-good'
            return 'score-needs-work'
        }

        const getPerformanceLabel = (score) => {
            if (score >= 8) return 'Excellent Performance'
            if (score >= 6) return 'Good Performance'
            return 'Needs Improvement'
        }

        const getPerformanceMessage = (score) => {
            if (score >= 8) {
                return 'You demonstrated strong performance across your evaluated answers. Keep practising to maintain consistency.'
            }

            if (score >= 6) {
                return 'You have a good foundation. Focus on making your answers more structured and adding relevant examples.'
            }

            return 'This interview highlights opportunities to strengthen your fundamentals and communicate your answers more clearly.'
        }

        const toggleQuestion = (questionNumber) => {
            setExpandedQuestions(previous =>
                previous.includes(questionNumber)
                    ? previous.filter(number => number !== questionNumber)
                    : [...previous, questionNumber]
            )
        }

        return (
            <div className="details-container">

                <button
                    className="details-back-button"
                    onClick={onBack}
                >
                    ← Back to Interview History
                </button>

                {/* Report Header */}
                <div className="details-heading">
                    <div>
                        <span className="details-eyebrow">
                            MOCKMATE AI / PERFORMANCE REPORT
                        </span>

                        <h1>Interview Report</h1>

                        <p>
                            Your interview performance, AI evaluation and improvement insights.
                        </p>
                    </div>

                    <span className="details-difficulty">
                        {interview?.difficulty || 'Standard'}
                    </span>
                </div>

                {/* Interview Overview */}
                <section className="details-overview">
                    <div className="overview-main">
                        <div className="overview-icon">✦</div>

                        <div>
                            <span className="overview-label">
                                INTERVIEW ROLE
                            </span>

                            <h2>{interview?.role || 'Interview'}</h2>

                            <p>
                                {interview?.interviewType || 'General'} Interview
                            </p>
                        </div>
                    </div>

                    <div className="overview-stats">
                        <div className="overview-stat">
                            <span>Questions Evaluated</span>
                            <strong>{loading ? '...' : totalQuestions}</strong>
                        </div>

                        <div className="overview-stat">
                            <span>Average Score</span>
                            <strong>
                                {loading ? '...' : `${averageScore.toFixed(1)}/10`}
                            </strong>
                        </div>

                        <div className="overview-stat">
                            <span>Difficulty</span>
                            <strong className="difficulty-value">
                                {interview?.difficulty || 'Standard'}
                            </strong>
                        </div>
                    </div>
                </section>

                {/* Loading State */}
                {loading && (
                    <div className="details-state">
                        <div className="details-loader" />
                        <h3>Preparing your interview report</h3>
                        <p>Fetching your answers and AI evaluation...</p>
                    </div>
                )}

                {/* Error State */}
                {!loading && error && (
                    <div className="details-state details-error">
                        <span>⚠</span>
                        <h3>Unable to load report</h3>
                        <p>{error}</p>

                        <button onClick={onBack}>
                            Back to History
                        </button>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && answers.length === 0 && (
                    <div className="details-state">
                        <span className="empty-icon">◎</span>
                        <h3>No evaluated answers found</h3>
                        <p>
                            This interview does not have any evaluated answers yet.
                        </p>
                    </div>
                )}

                {/* Actual Performance Report */}
                {!loading && !error && answers.length > 0 && (
                    <>
                        {/* Overall Score Hero */}
                        <section className="report-hero">
                            <div className="report-hero-content">
                                <span className="report-eyebrow">
                                    YOUR OVERALL PERFORMANCE
                                </span>

                                <h2>{getPerformanceLabel(averageScore)}</h2>

                                <p>
                                    {getPerformanceMessage(averageScore)}
                                </p>

                                <div className="report-hero-meta">
                                    <span>✦ {totalQuestions} answers evaluated</span>
                                    <span>✦ AI-powered assessment</span>
                                </div>
                            </div>

                            <div className="report-score-ring">
                                <div className="report-score-inner">
                                    <strong>{overallScore}</strong>
                                    <span>OUT OF 100</span>
                                </div>
                            </div>
                        </section>

                        {/* Performance Overview */}
                        <section className="details-performance">
                            <div className="performance-heading">
                                <div>
                                    <h2>Performance Overview</h2>
                                    <p>
                                        Your average score across all evaluated questions
                                    </p>
                                </div>

                                <span className={`performance-badge ${getScoreClass(averageScore)}`}>
                                    {getPerformanceLabel(averageScore)}
                                </span>
                            </div>

                            <div className="performance-score-area">
                                <div className="performance-score">
                                    <strong>{averageScore.toFixed(1)}</strong>
                                    <span>/ 10</span>
                                </div>

                                <div className="performance-progress">
                                    <div className="performance-progress-track">
                                        <div
                                            className={`performance-progress-fill ${getScoreClass(averageScore)}`}
                                            style={{
                                                width: `${Math.min(100, Math.max(0, overallScore))}%`
                                            }}
                                        />
                                    </div>

                                    <p>
                                        You scored {averageScore.toFixed(1)} out of 10
                                        across {totalQuestions} evaluated questions.
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* Personalized Improvement Focus */}
                        <section className="report-insights">
                            <div className="report-section-heading">
                                <div>
                                    <span className="details-eyebrow">
                                        PERSONALIZED INSIGHTS
                                    </span>
                                    <h2>Your next improvement focus</h2>
                                    <p>
                                        Use your actual AI evaluation to decide what to practise next.
                                    </p>
                                </div>
                            </div>

                            <div className="report-insight-grid">
                                <article className="report-insight-card report-strength-card">
                                    <div className="report-insight-top">
                                        <span>✦</span>
                                        <span>YOUR STRONGEST ANSWER</span>
                                    </div>

                                    <strong>
                                        {Number(strongestAnswer.score || 0).toFixed(1)}
                                        <small>/10</small>
                                    </strong>

                                    <p className="report-insight-question">
                                        Question {strongestAnswer.questionNumber}
                                    </p>

                                    <p>
                                        {strongestAnswer.questionText || 'Question not available'}
                                    </p>
                                </article>

                                <article className="report-insight-card report-focus-card">
                                    <div className="report-insight-top">
                                        <span>↗</span>
                                        <span>YOUR IMPROVEMENT FOCUS</span>
                                    </div>

                                    <strong>
                                        {Number(weakestAnswer.score || 0).toFixed(1)}
                                        <small>/10</small>
                                    </strong>

                                    <p className="report-insight-question">
                                        Question {weakestAnswer.questionNumber}
                                    </p>

                                    <p>
                                        {weakestAnswer.suggestion ||
                                            weakestAnswer.feedback ||
                                            'Review this answer and practise explaining the topic more clearly.'}
                                    </p>
                                </article>
                            </div>
                        </section>

                        {/* Performance Highlights */}
                        <section className="performance-highlights">
                            <div className="highlights-heading">
                                <div>
                                    <h2>Performance Highlights</h2>
                                    <p>
                                        Understand how your answers performed.
                                    </p>
                                </div>

                                <span className="highlights-icon">✦</span>
                            </div>

                            <div className="highlights-grid">
                                <div className="highlight-card strongest-card">
                                    <div className="highlight-card-top">
                                        <span className="highlight-icon">🏆</span>
                                        <span className="highlight-label">
                                            STRONGEST ANSWER
                                        </span>
                                    </div>

                                    <strong className="highlight-score">
                                        {Number(strongestAnswer.score || 0).toFixed(1)}
                                        <span>/10</span>
                                    </strong>

                                    <p className="highlight-question">
                                        Question {strongestAnswer.questionNumber}
                                    </p>

                                    <p className="highlight-description">
                                        Your highest-scoring answer in this interview.
                                    </p>
                                </div>

                                <div className="highlight-card weakest-card">
                                    <div className="highlight-card-top">
                                        <span className="highlight-icon">🎯</span>
                                        <span className="highlight-label">
                                            NEEDS IMPROVEMENT
                                        </span>
                                    </div>

                                    <strong className="highlight-score">
                                        {Number(weakestAnswer.score || 0).toFixed(1)}
                                        <span>/10</span>
                                    </strong>

                                    <p className="highlight-question">
                                        Question {weakestAnswer.questionNumber}
                                    </p>

                                    <p className="highlight-description">
                                        Focus on improving this answer in your next practice.
                                    </p>
                                </div>
                            </div>

                            {/* Score Distribution */}
                            <div className="distribution-card">
                                <div className="distribution-heading">
                                    <div>
                                        <h3>Score Distribution</h3>
                                        <p>
                                            Breakdown of your evaluated answers
                                        </p>
                                    </div>

                                    <span>{totalQuestions} Answers</span>
                                </div>

                                <div className="distribution-list">
                                    <div className="distribution-item">
                                        <div className="distribution-info">
                                            <span className="distribution-dot excellent-dot" />
                                            <span>Excellent (8–10)</span>
                                            <strong>{scoreDistribution.excellent}</strong>
                                        </div>

                                        <div className="distribution-track">
                                            <div
                                                className="distribution-fill excellent-fill"
                                                style={{
                                                    width: `${scoreDistribution.excellent / totalQuestions * 100}%`
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div className="distribution-item">
                                        <div className="distribution-info">
                                            <span className="distribution-dot good-dot" />
                                            <span>Good (6–7.9)</span>
                                            <strong>{scoreDistribution.good}</strong>
                                        </div>

                                        <div className="distribution-track">
                                            <div
                                                className="distribution-fill good-fill"
                                                style={{
                                                    width: `${scoreDistribution.good / totalQuestions * 100}%`
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div className="distribution-item">
                                        <div className="distribution-info">
                                            <span className="distribution-dot weak-dot" />
                                            <span>Needs Work (Below 6)</span>
                                            <strong>{scoreDistribution.needsWork}</strong>
                                        </div>

                                        <div className="distribution-track">
                                            <div
                                                className="distribution-fill weak-fill"
                                                style={{
                                                    width: `${scoreDistribution.needsWork / totalQuestions * 100}%`
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Question-wise Analysis */}
                        <section className="details-answers">
                            <div className="answers-section-heading">
                                <div>
                                    <h2>Question-wise Analysis</h2>
                                    <p>
                                        Explore your answers and personalized AI feedback.
                                    </p>
                                </div>

                                <span className="question-count">
                                    {totalQuestions} Questions
                                </span>
                            </div>

                            {answers.map((answer, index) => {
                                const questionNumber = answer.questionNumber ?? index + 1
                                const isExpanded = expandedQuestions.includes(questionNumber)

                                return (
                                    <article
                                        className={`answer-card ${isExpanded ? 'answer-card-expanded' : ''}`}
                                        key={answer.id ?? questionNumber}
                                    >
                                        <button
                                            className="answer-card-header"
                                            onClick={() => toggleQuestion(questionNumber)}
                                            aria-expanded={isExpanded}
                                        >
                                            <div className="question-heading-left">
                                                <span className="question-number">
                                                    {String(questionNumber).padStart(2, '0')}
                                                </span>

                                                <div>
                                                    <span className="question-label">
                                                        INTERVIEW QUESTION
                                                    </span>

                                                    <h3>Question {questionNumber}</h3>
                                                </div>
                                            </div>

                                            <div className="question-heading-right">
                                                <span className={`answer-score ${getScoreClass(answer.score)}`}>
                                                    {Number(answer.score) || 0}/10
                                                </span>

                                                <span className={`question-chevron ${isExpanded ? 'rotated' : ''}`}>
                                                    ⌄
                                                </span>
                                            </div>
                                        </button>

                                        {isExpanded && (
                                            <div className="answer-card-body">
                                                <div className="answer-section">
                                                    <h4>
                                                        <span>Q</span>
                                                        Interview Question
                                                    </h4>

                                                    <p>
                                                        {answer.questionText || 'Question not available'}
                                                    </p>
                                                </div>

                                                <div className="answer-section">
                                                    <h4>
                                                        <span>A</span>
                                                        Your Answer
                                                    </h4>

                                                    <p>
                                                        {answer.candidateAnswer || 'Not answered'}
                                                    </p>
                                                </div>

                                                <div className="answer-feedback-grid">
                                                    <div className="feedback-box">
                                                        <h4>
                                                            <span>✦</span>
                                                            AI Feedback
                                                        </h4>

                                                        <p>
                                                            {answer.feedback || 'No feedback available'}
                                                        </p>
                                                    </div>

                                                    <div className="suggestion-box">
                                                        <h4>
                                                            <span>↗</span>
                                                            Improvement Suggestion
                                                        </h4>

                                                        <p>
                                                            {answer.suggestion || 'No suggestion available'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </article>
                                )
                            })}
                        </section>
                    </>
                )}
            </div>
        )
    }

    export default InterviewDetails

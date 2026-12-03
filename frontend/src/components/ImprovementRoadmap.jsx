
import { useEffect, useState } from 'react'
import API_BASE_URL from '../api'
import './ImprovementRoadmap.css'

function ImprovementRoadmap({ onPracticeNow }) {
    const [roadmap, setRoadmap] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [expandedTasks, setExpandedTasks] = useState({})
    const [updatingTasks, setUpdatingTasks] = useState({})

    useEffect(() => {
        let isMounted = true

        const fetchRoadmap = async () => {
            try {
                setLoading(true)
                setError('')

                const accessToken = sessionStorage.getItem('accessToken')

                const response = await fetch(
                    `${API_BASE_URL}/interview/improvement-roadmap`,
                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`
                        }
                    }
                )

                const data = await response.json()

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                        data.error ||
                        'Unable to load improvement roadmap.'
                    )
                }

                if (isMounted) {
                    setRoadmap({
                        ...data,
                        tasks: Array.isArray(data.tasks) ? data.tasks : []
                    })
                }

            } catch (err) {
                console.error('Improvement roadmap error:', err)

                if (isMounted) {
                    setError(err.message || 'Unable to load improvement roadmap.')
                }
            } finally {
                if (isMounted) {
                    setLoading(false)
                }
            }
        }

        fetchRoadmap()

        return () => {
            isMounted = false
        }
    }, [])

    const toggleTask = (index) => {
        setExpandedTasks(previous => ({
            ...previous,
            [index]: !previous[index]
        }))
    }

    const updateTaskStatus = async (taskId, status) => {
        try {
            setUpdatingTasks(previous => ({
                ...previous,
                [taskId]: true
            }))

            const accessToken = sessionStorage.getItem('accessToken')

            const response = await fetch(
                `${API_BASE_URL}/interview/improvement-roadmap/tasks/${taskId}/status`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${accessToken}`
                    },
                    body: JSON.stringify({ status })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    data.error ||
                    'Unable to update task progress.'
                )
            }

            const updatedStatus = data.status || status

            setRoadmap(previous => ({
                ...previous,
                tasks: (Array.isArray(previous?.tasks) ? previous.tasks : []).map(task =>
                    task.id === taskId
                        ? { ...task, status: updatedStatus }
                        : task
                )
            }))

            return true

        } catch (err) {
            console.error('Task status update error:', err)
            alert(err.message || 'Unable to update task progress.')
            return false

        } finally {
            setUpdatingTasks(previous => ({
                ...previous,
                [taskId]: false
            }))
        }
    }

    const handlePracticeNow = async (task) => {
        if (task.status === 'COMPLETED') {
            onPracticeNow?.(task.topic, task.id)
            return
        }

        if (task.status !== 'IN_PROGRESS') {
            const updated = await updateTaskStatus(
                task.id,
                'IN_PROGRESS'
            )

            if (!updated) {
                return
            }
        }

        onPracticeNow?.(task.topic, task.id)
    }
    if (loading) {
        return (
            <section className="roadmap-panel">
                <div className="roadmap-loading">
                    <div className="roadmap-loader"></div>
                    <h3>Loading your improvement roadmap</h3>
                    <p>Getting your saved progress...</p>
                </div>
            </section>
        )
    }

    if (error) {
        return (
            <section className="roadmap-panel">
                <div className="roadmap-empty">
                    <span className="roadmap-empty-icon">✦</span>
                    <h3>Roadmap unavailable</h3>
                    <p>{error}</p>

                    <button onClick={() => window.location.reload()}>
                        Try Again
                    </button>
                </div>
            </section>
        )
    }

    const tasks = Array.isArray(roadmap?.tasks)
        ? roadmap.tasks
        : []

    const completedTasks = tasks.filter(
        task => task.status === 'COMPLETED'
    ).length

    const progress = tasks.length > 0
        ? Math.round((completedTasks / tasks.length) * 100)
        : 0

    return (
        <section className="roadmap-section">

            <div className="roadmap-heading">
                <div>
                    <div className="roadmap-eyebrow">
                        <span>✦</span> AI POWERED PERSONAL PLAN
                    </div>

                    <h2>Improvement Roadmap</h2>

                    <p>
                        Your personalized action plan based on actual interview
                        performance.
                    </p>
                </div>

                <div className="roadmap-ai-badge">
                    <span>✧</span> AI Generated
                </div>
            </div>

            <div className="roadmap-assessment">
                <div className="assessment-icon">✦</div>
                <div>
                    <span>AI PERFORMANCE ASSESSMENT</span>
                    <p>
                        {roadmap?.overallAssessment || 'Complete interviews to receive your personalized assessment.'}
                    </p>
                </div>
            </div>

            {tasks.length > 0 && (
                <div className="roadmap-progress-card">
                    <div className="roadmap-progress-heading">
                        <div>
                            <h3>Your Learning Progress</h3>
                            <p>
                                {completedTasks} of {tasks.length} tasks completed
                            </p>
                        </div>

                        <strong>{progress}%</strong>
                    </div>

                    <div className="roadmap-progress-track">
                        <div
                            className="roadmap-progress-fill"
                            style={{ width: `${progress}%` }}
                        ></div>
                    </div>
                </div>
            )}

            {tasks.length === 0 ? (
                <div className="roadmap-empty">
                    <span className="roadmap-empty-icon">✓</span>
                    <h3>Your roadmap is ready for the next step</h3>
                    <p>
                        Complete more interviews to get detailed,
                        evidence-based improvement tasks.
                    </p>
                </div>
            ) : (
                <div className="roadmap-task-list">
                    {tasks.map((task, index) => {
                        const isExpanded = Boolean(expandedTasks[index])
                        const isUpdating = Boolean(updatingTasks[task.id])
                        const practiceQuestions = Array.isArray(task.practiceQuestions)
                            ? task.practiceQuestions
                            : []

                        return (
                            <article
                                className="roadmap-task-card"
                                key={task.id ?? index}
                            >

                                <div className="roadmap-task-top">
                                    <div className="roadmap-task-number">
                                        {String(index + 1).padStart(2, '0')}
                                    </div>

                                    <div className="roadmap-task-title">
                                        <div className="roadmap-task-meta">
                                            <span
                                                className={`priority-badge ${(task.priority || 'medium').toLowerCase()}`}
                                            >
                                                {task.priority || 'Medium'} Priority
                                            </span>

                                            <span className="roadmap-duration">
                                                ◷ {task.estimatedDays ?? '—'} days
                                            </span>
                                        </div>

                                        <h3>{task.topic || 'Improvement Task'}</h3>
                                    </div>

                                    <button
                                        className={`roadmap-expand-button ${isExpanded ? 'expanded' : ''}`}
                                        onClick={() => toggleTask(index)}
                                        aria-label="Toggle task details"
                                        aria-expanded={isExpanded}
                                    >
                                        {isExpanded ? '−' : '+'}
                                    </button>
                                </div>

                                <p className="roadmap-reason">
                                    {task.reason || 'Work on this topic to improve your interview performance.'}
                                </p>

                                <div className="roadmap-action">
                                    <span className="action-icon">↗</span>
                                    <div>
                                        <strong>Recommended Action</strong>
                                        <p>
                                            {task.action || 'Practise this topic regularly.'}
                                        </p>
                                    </div>
                                </div>

                                <div className="roadmap-status-control">
                                    <label>Task Progress</label>

                                    <select
                                        value={task.status || 'PENDING'}
                                        disabled={isUpdating}
                                        onChange={(e) =>
                                            updateTaskStatus(
                                                task.id,
                                                e.target.value
                                            )
                                        }
                                    >
                                        <option value="PENDING">Pending</option>
                                        <option value="IN_PROGRESS">In Progress</option>
                                        <option value="COMPLETED">Completed</option>
                                    </select>

                                    {isUpdating && (
                                        <span>Saving...</span>
                                    )}
                                </div>

                                <button
                                    className="roadmap-start-practice"
                                    disabled={isUpdating}
                                    onClick={() => handlePracticeNow(task)}
                                >
                                    {isUpdating
                                        ? 'Updating...'
                                        : '✦ Practice Now →'}
                                </button>

                                {isExpanded && (
                                    <div className="roadmap-practice">
                                        <h4>Practice Questions</h4>

                                        {practiceQuestions.length > 0 ? (
                                            <ol>
                                                {practiceQuestions.map(
                                                    (question, questionIndex) => (
                                                        <li key={questionIndex}>
                                                            {question}
                                                        </li>
                                                    )
                                                )}
                                            </ol>
                                        ) : (
                                            <p>No practice questions available.</p>
                                        )}
                                    </div>
                                )}

                                <button
                                    className="roadmap-practice-toggle"
                                    onClick={() => toggleTask(index)}
                                >
                                    {isExpanded
                                        ? 'Hide practice questions ↑'
                                        : 'View practice questions →'}
                                </button>

                            </article>
                        )
                    })}
                </div>
            )}

            <div className="roadmap-footer">
                <span>✦</span>
                Your task progress is saved to your account.
            </div>

        </section>
    )
}

export default ImprovementRoadmap

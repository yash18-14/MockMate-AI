
import { useState } from 'react'
import './InterviewHistory.css'

function InterviewHistory({
                              interviews = [],
                              loading,
                              onInterviewSelect,
                              onResumeInterview,
                              onBack,
                          }) {
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('All')
    const [typeFilter, setTypeFilter] = useState('All')

    const formatDate = (dateValue) => {
        if (!dateValue) return '—'

        const date = new Date(dateValue)

        if (Number.isNaN(date.getTime())) return '—'

        return date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        })
    }

    const completedCount = interviews.filter(
        (item) => item.status?.toUpperCase() === 'COMPLETED'
    ).length

    const inProgressCount = interviews.filter(
        (item) => item.status?.toUpperCase() === 'IN_PROGRESS'
    ).length

    const predefinedTypes = ['technical', 'hr', 'behavioral']

    const filteredInterviews = interviews.filter((interview) => {
        const searchText = search.toLowerCase().trim()

        const role = interview.role?.toLowerCase() || ''
        const interviewType = interview.interviewType?.toLowerCase() || ''

        const matchesSearch =
            role.includes(searchText) ||
            interviewType.includes(searchText)

        const normalizedStatus = interview.status
            ?.toLowerCase()
            .replaceAll('_', ' ')

        const matchesStatus =
            statusFilter === 'All' ||
            normalizedStatus === statusFilter.toLowerCase()

        const matchesType =
            typeFilter === 'All' ||
            (typeFilter === 'Other'
                ? interviewType !== '' &&
                !predefinedTypes.includes(interviewType)
                : interviewType === typeFilter.toLowerCase())

        return matchesSearch && matchesStatus && matchesType
    })

    return (
        <div className="history-container">

            {/* Page Header */}
            <section className="history-heading">

                <div className="history-heading-content">

                    <button
                        type="button"
                        className="history-back-button"
                        onClick={onBack}
                    >
                        <span>←</span>
                        Back to Dashboard
                    </button>

                    <div className="history-eyebrow">
                        <span className="history-eyebrow-dot"></span>
                        YOUR INTERVIEW JOURNEY
                    </div>

                    <h1>
                        Interview <span>History</span>
                    </h1>

                    <p>
                        Review your past sessions, track your progress,
                        and continue preparing for your next opportunity.
                    </p>

                </div>

                <div className="history-header-decoration">
                    <div className="history-decoration-circle circle-a"></div>
                    <div className="history-decoration-circle circle-b"></div>

                    <div className="history-decoration-content">
                        <span>✦</span>
                        <strong>{interviews.length}</strong>
                        <small>Total Sessions</small>
                    </div>
                </div>

            </section>

            {/* Statistics */}
            <section className="history-stats-grid">

                <div className="history-stat-card">
                    <div className="history-stat-icon history-icon-purple">
                        ◫
                    </div>
                    <div>
                        <span>Total Interviews</span>
                        <strong>{interviews.length}</strong>
                        <small>All your sessions</small>
                    </div>
                </div>

                <div className="history-stat-card">
                    <div className="history-stat-icon history-icon-green">
                        ✓
                    </div>
                    <div>
                        <span>Completed</span>
                        <strong>{completedCount}</strong>
                        <small>Finished sessions</small>
                    </div>
                </div>

                <div className="history-stat-card">
                    <div className="history-stat-icon history-icon-orange">
                        ◷
                    </div>
                    <div>
                        <span>In Progress</span>
                        <strong>{inProgressCount}</strong>
                        <small>Sessions to continue</small>
                    </div>
                </div>

            </section>

            {/* Interview List */}
            <section className="history-content-card">

                <div className="history-list-heading">
                    <div>
                        <span className="history-section-eyebrow">
                            SESSION OVERVIEW
                        </span>
                        <h2>Your Interviews</h2>
                        <p>Search, filter, and revisit your interview sessions.</p>
                    </div>

                    <div className="history-results-count">
                        {filteredInterviews.length} Results
                    </div>
                </div>

                {/* Filters */}
                <div className="history-filters">

                    <div className="history-search-box">
                        <span>⌕</span>

                        <input
                            type="text"
                            placeholder="Search by role or interview type..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                aria-label="Clear search"
                            >
                                ×
                            </button>
                        )}
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        aria-label="Filter by status"
                    >
                        <option value="All">All Status</option>
                        <option value="Completed">Completed</option>
                        <option value="In Progress">In Progress</option>
                    </select>

                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        aria-label="Filter by interview type"
                    >
                        <option value="All">All Types</option>
                        <option value="Technical">Technical</option>
                        <option value="HR">HR</option>
                        <option value="Behavioral">Behavioral</option>
                        <option value="Other">Other</option>
                    </select>

                </div>

                {/* Table */}
                <div className="history-table-wrapper">

                    <div className="history-table">

                        <div className="history-table-header">
                            <span>INTERVIEW SESSION</span>
                            <span>DATE</span>
                            <span>DIFFICULTY</span>
                            <span>EXPERIENCE</span>
                            <span>STATUS</span>
                            <span>ACTION</span>
                        </div>

                        {loading ? (

                            <div className="history-empty">
                                <div className="history-empty-icon">◷</div>
                                <strong>Loading your interviews</strong>
                                <p>
                                    Please wait while we fetch your session history.
                                </p>
                            </div>

                        ) : filteredInterviews.length === 0 ? (

                            <div className="history-empty">
                                <div className="history-empty-icon">⌕</div>
                                <strong>No interviews found</strong>
                                <p>
                                    {interviews.length === 0
                                        ? 'Your completed and ongoing interviews will appear here.'
                                        : 'Try changing your search or filters to find a session.'}
                                </p>

                                {(search ||
                                    statusFilter !== 'All' ||
                                    typeFilter !== 'All') && (
                                    <button
                                        type="button"
                                        className="history-clear-filters"
                                        onClick={() => {
                                            setSearch('')
                                            setStatusFilter('All')
                                            setTypeFilter('All')
                                        }}
                                    >
                                        Clear Filters
                                    </button>
                                )}
                            </div>

                        ) : (

                            filteredInterviews.map((interview) => {

                                const isInProgress =
                                    interview.status?.toUpperCase() === 'IN_PROGRESS'

                                const isCompleted =
                                    interview.status?.toUpperCase() === 'COMPLETED'

                                const normalizedType =
                                    interview.interviewType || 'Interview'

                                return (
                                    <div
                                        className="history-table-row"
                                        key={interview.sessionId}
                                    >

                                        <div
                                            className="history-interview-name"
                                            role="button"
                                            tabIndex={0}
                                            title="View interview details"
                                            onClick={() =>
                                                onInterviewSelect?.(interview)
                                            }
                                            onKeyDown={(e) => {
                                                if (
                                                    e.key === 'Enter' ||
                                                    e.key === ' '
                                                ) {
                                                    e.preventDefault()
                                                    onInterviewSelect?.(interview)
                                                }
                                            }}
                                        >

                                            <div className="history-interview-icon">
                                                ◫
                                            </div>

                                            <div className="history-interview-info">
                                                <strong>
                                                    {interview.role || 'Untitled Interview'}
                                                </strong>
                                                <span>{normalizedType}</span>
                                            </div>

                                        </div>

                                        <span className="history-date">
                                            {formatDate(interview.createdAt)}
                                        </span>

                                        <span className="history-difficulty">
                                            {interview.difficulty || '—'}
                                        </span>

                                        <span className="history-experience">
                                            {interview.experienceLevel || '—'}
                                        </span>

                                        <span
                                            className={`history-status ${
                                                isCompleted
                                                    ? 'history-status-completed'
                                                    : isInProgress
                                                        ? 'history-status-progress'
                                                        : 'history-status-unknown'
                                            }`}
                                        >
                                            <span className="history-status-dot"></span>
                                            {interview.status?.replaceAll('_', ' ') || 'Unknown'}
                                        </span>

                                        <div className="history-actions">

                                            {isInProgress ? (
                                                <button
                                                    type="button"
                                                    className="history-resume-button"
                                                    onClick={() =>
                                                        onResumeInterview?.(interview)
                                                    }
                                                >
                                                    Resume <span>→</span>
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    className="history-details-button"
                                                    onClick={() =>
                                                        onInterviewSelect?.(interview)
                                                    }
                                                >
                                                    Details <span>↗</span>
                                                </button>
                                            )}

                                        </div>

                                    </div>
                                )
                            })

                        )}

                    </div>

                </div>

                <div className="history-footer">
                    <span>
                        Showing <strong>{filteredInterviews.length}</strong> of{' '}
                        <strong>{interviews.length}</strong> interviews
                    </span>

                    <span className="history-footer-note">
                        ✦ Your progress, all in one place
                    </span>
                </div>

            </section>

        </div>
    )
}

export default InterviewHistory

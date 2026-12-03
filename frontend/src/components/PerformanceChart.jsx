
import './PerformanceChart.css'

function PerformanceChart({ interviews = [] }) {

    const validInterviews = Array.isArray(interviews)
        ? interviews
        : []

    if (validInterviews.length === 0) {
        return (
            <div className="performance-chart-card">
                <h2>Interview Score Trend</h2>
                <p>Complete an interview to see your performance chart.</p>
            </div>
        )
    }

    return (
        <div className="performance-chart-card">
            <div className="performance-chart-header">
                <div>
                    <h2>Interview Score Trend</h2>
                    <p>Your scores across completed interviews</p>
                </div>
            </div>

            <div className="performance-chart-list">
                {validInterviews.map((interview, index) => {
                    const score = Number(interview.averageScore) || 0
                    const safeScore = Math.min(10, Math.max(0, score))
                    const percentage = safeScore * 10

                    return (
                        <div
                            className="performance-chart-item"
                            key={interview.sessionId ?? index}
                        >
                            <div className="performance-chart-label">
                                <span>Interview {index + 1}</span>
                                <strong>{safeScore.toFixed(2)} / 10</strong>
                            </div>

                            <div className="performance-chart-track">
                                <div
                                    className="performance-chart-fill"
                                    style={{
                                        width: `${percentage}%`
                                    }}
                                />
                            </div>

                            <small>{interview.role || 'Interview'}</small>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default PerformanceChart

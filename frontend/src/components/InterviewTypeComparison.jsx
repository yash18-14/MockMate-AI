
import './InterviewTypeComparison.css'

function InterviewTypeComparison({ data = [] }) {

    const comparisonData = Array.isArray(data) ? data : []

    return (
        <div className="type-comparison-card">
            <h2>Interview Type Performance</h2>
            <p>Compare your average scores by interview type.</p>

            {comparisonData.length === 0 ? (
                <p className="insight-empty">
                    Complete interviews across different types to compare your performance.
                </p>
            ) : (
                <div className="type-comparison-grid">
                    {comparisonData.map((item, index) => {
                        const score = Number(item.averageScore) || 0
                        const safeScore = Math.min(10, Math.max(0, score))
                        const percentage = safeScore * 10

                        return (
                            <div
                                className="type-comparison-item"
                                key={item.type || index}
                            >
                                <h3>{item.type || 'Other'}</h3>

                                <div className="type-comparison-score">
                                    {safeScore.toFixed(2)}
                                    <span>/ 10</span>
                                </div>

                                <div className="type-comparison-track">
                                    <div
                                        className="type-comparison-fill"
                                        style={{
                                            width: `${percentage}%`
                                        }}
                                    />
                                </div>

                                <small>
                                    {Number(item.totalInterviews) || 0} completed interviews
                                </small>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default InterviewTypeComparison

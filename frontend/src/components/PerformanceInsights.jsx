
import './PerformanceInsights.css'

function PerformanceInsights({ insights = {} }) {

    const strengths = Array.isArray(insights.strengths)
        ? insights.strengths.filter(item => typeof item === 'string' && item.trim())
        : []

    const weaknesses = Array.isArray(insights.weaknesses)
        ? insights.weaknesses.filter(item => typeof item === 'string' && item.trim())
        : []

    const recommendations = Array.isArray(insights.recommendations)
        ? insights.recommendations.filter(
            item =>
                typeof item === 'string' &&
                item.trim() &&
                !item.toLowerCase().includes('no improvement needed')
        )
        : []

    const sections = [
        {
            title: 'Your Strengths',
            icon: '💪',
            items: strengths,
            empty: 'Complete interviews to discover your strengths.'
        },
        {
            title: 'Areas to Improve',
            icon: '🎯',
            items: weaknesses,
            empty: 'No major weaknesses identified yet.'
        },
        {
            title: 'AI Recommendations',
            icon: '🚀',
            items: recommendations,
            empty: 'No recommendations available yet.'
        }
    ]

    return (
        <div className="performance-insights-grid">
            {sections.map(section => (
                <div className="insight-card" key={section.title}>
                    <h2>
                        <span>{section.icon}</span>
                        {section.title}
                    </h2>

                    {section.items.length === 0 ? (
                        <p className="insight-empty">
                            {section.empty}
                        </p>
                    ) : (
                        <ul>
                            {section.items.map((item, index) => (
                                <li key={`${section.title}-${index}`}>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            ))}
        </div>
    )
}

export default PerformanceInsights

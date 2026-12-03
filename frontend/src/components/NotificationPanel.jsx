
import './NotificationPanel.css'

function NotificationPanel({
                               notifications = [],
                               onMarkRead,
                               onMarkAllRead,
                               onClose
                           }) {
    const safeNotifications = Array.isArray(notifications)
        ? notifications
        : []

    const unreadCount = safeNotifications.filter(
        notification => !notification.read
    ).length

    const handleMarkRead = (id) => {
        if (typeof onMarkRead === 'function') {
            onMarkRead(id)
        }
    }

    return (
        <div
            className="notification-panel"
            role="dialog"
            aria-label="Notifications"
        >
            <div className="notification-header">
                <div>
                    <h3>Notifications</h3>
                    <span>
                        {unreadCount} unread notifications
                    </span>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close notifications"
                    title="Close"
                >
                    ✕
                </button>
            </div>

            <div className="notification-actions">
                <button
                    type="button"
                    onClick={onMarkAllRead}
                    disabled={unreadCount === 0}
                >
                    Mark all as read
                </button>
            </div>

            <div className="notification-list">
                {safeNotifications.length === 0 ? (
                    <div className="notification-empty">
                        <span>🔔</span>
                        <p>No notifications yet</p>
                        <small>
                            Your interview updates will appear here.
                        </small>
                    </div>
                ) : (
                    safeNotifications.map(notification => {
                        const isRead = Boolean(notification.read)

                        return (
                            <div
                                key={notification.id}
                                className={`notification-item ${
                                    isRead ? 'read' : 'unread'
                                }`}
                                onClick={() => handleMarkRead(notification.id)}
                                onKeyDown={event => {
                                    if (
                                        !isRead &&
                                        (event.key === 'Enter' || event.key === ' ')
                                    ) {
                                        event.preventDefault()
                                        handleMarkRead(notification.id)
                                    }
                                }}
                                role="button"
                                tabIndex={isRead ? -1 : 0}
                                aria-label={`${notification.title || 'Notification'}. ${
                                    isRead ? 'Read' : 'Unread'
                                }`}
                            >
                                <div className="notification-icon">
                                    {notification.icon || '🔔'}
                                </div>

                                <div className="notification-content">
                                    <strong>
                                        {notification.title || 'Notification'}
                                    </strong>

                                    <p>
                                        {notification.message || ''}
                                    </p>

                                    <small>
                                        {notification.time || ''}
                                    </small>
                                </div>

                                {!isRead && (
                                    <span className="unread-dot"></span>
                                )}
                            </div>
                        )
                    })
                )}
            </div>
        </div>
    )
}

export default NotificationPanel


import { useState, useEffect } from 'react'

import PerformanceChart from './components/PerformanceChart'
import InterviewHistory from './components/InterviewHistory'
import InterviewDetails from './components/InterviewDetails'
import NewInterview from './components/NewInterview'
import InterviewRoom from './components/InterviewRoom'
import Auth from './components/Auth'
import API_BASE_URL from './api'
import InterviewTypeComparison from './components/InterviewTypeComparison'
import PerformanceInsights from './components/PerformanceInsights'
import NotificationPanel from './components/NotificationPanel'
import VoiceInterviewRoom from './components/VoiceInterviewRoom'
import ImprovementRoadmap from './components/ImprovementRoadmap'
import SmartPractice from './components/SmartPractice'

import './App.css'

function normalizeNotification(notification) {
  return {
    ...notification,
    read: notification.read ?? notification.isRead ?? notification.is_read ?? false,
    time: notification.time ?? (
        notification.createdAt || notification.created_at
            ? new Date(notification.createdAt ?? notification.created_at)
                .toLocaleString('en-IN')
            : 'Recently'
    )
  }
}

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [selectedInterview, setSelectedInterview] = useState(null)
  const [activeInterview, setActiveInterview] = useState(null)

  const [practiceTopic, setPracticeTopic] = useState('')
  const [practiceTaskId, setPracticeTaskId] = useState(null)

  const [searchQuery, setSearchQuery] = useState('')

  const [notifications, setNotifications] = useState([])
  const [isNotificationOpen, setIsNotificationOpen] = useState(false)

  // Dynamic logged-in user profile
  const [currentUser, setCurrentUser] = useState(null)

  // Sidebar controls
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  const [isAuthenticated, setIsAuthenticated] = useState(
      Boolean(sessionStorage.getItem('accessToken'))
  )

  const [performanceInsights, setPerformanceInsights] = useState({
    strengths: [],
    weaknesses: [],
    recommendations: []
  })

  const [dataRefreshKey, setDataRefreshKey] = useState(0)

  const [performance, setPerformance] = useState({
    totalInterviews: 0,
    totalQuestionsAttempted: 0,
    overallAverageScore: 0,
    highestScore: 0
  })

  const [performanceLoading, setPerformanceLoading] = useState(true)
  const [recentInterviews, setRecentInterviews] = useState([])
  const [historyLoading, setHistoryLoading] = useState(true)

  // Fetch logged-in user's profile
  useEffect(() => {
    if (!isAuthenticated) {
      setCurrentUser(null)
      return
    }

    const fetchProfile = async () => {
      try {
        const accessToken = sessionStorage.getItem('accessToken')

        if (!accessToken) return

        const response = await fetch(`${API_BASE_URL}/auth/profile`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        })

        if (!response.ok) {
          throw new Error('Failed to fetch user profile')
        }

        const data = await response.json()

        setCurrentUser({
          name: data.name || '',
          email: data.email || ''
        })
      } catch (error) {
        console.error('Profile API error:', error)
      }
    }

    fetchProfile()
  }, [isAuthenticated])

  // Dynamic name and avatar initials
  const displayName =
      currentUser?.name?.trim() ||
      currentUser?.email?.split('@')[0] ||
      'User'

  const userInitials = displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(word => word[0].toUpperCase())
      .join('') || 'U'

  // Close mobile sidebar
  const closeMobileSidebar = () => {
    setMobileSidebarOpen(false)
  }

  // Sidebar toggle
  const handleSidebarToggle = () => {
    if (window.innerWidth <= 700) {
      setMobileSidebarOpen(previous => !previous)
    } else {
      setSidebarCollapsed(previous => !previous)
    }
  }

  // Fetch notifications
  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([])
      return
    }

    const fetchNotifications = async () => {
      try {
        const accessToken = sessionStorage.getItem('accessToken')

        const response = await fetch(`${API_BASE_URL}/notifications`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        })

        if (!response.ok) {
          throw new Error('Failed to fetch notifications')
        }

        const data = await response.json()

        setNotifications(
            Array.isArray(data) ? data.map(normalizeNotification) : []
        )
      } catch (error) {
        console.error('Notifications API error:', error)
      }
    }

    fetchNotifications()
  }, [isAuthenticated])

  // Filter interviews
  const filteredInterviews = recentInterviews.filter(interview => {
    const query = searchQuery.toLowerCase().trim()

    return (
        (interview.role || '').toLowerCase().includes(query) ||
        (interview.interviewType || '').toLowerCase().includes(query) ||
        (interview.status || '').toLowerCase().includes(query)
    )
  })

  const completedInterviews = recentInterviews
      .filter(interview => interview.status === 'COMPLETED')
      .slice()
      .reverse()

  // Weekly activity
  const weeklyActivity = (() => {
    const today = new Date()
    const monday = new Date(today)

    monday.setHours(0, 0, 0, 0)
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7))

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday)
      date.setDate(monday.getDate() + index)

      const count = recentInterviews.filter(interview => {
        if (!interview.createdAt) return false

        const interviewDate = new Date(interview.createdAt)

        return (
            !Number.isNaN(interviewDate.getTime()) &&
            interviewDate.getFullYear() === date.getFullYear() &&
            interviewDate.getMonth() === date.getMonth() &&
            interviewDate.getDate() === date.getDate()
        )
      }).length

      return {
        label: date.toLocaleDateString('en-US', {
          weekday: 'short'
        }),
        count,
        isToday: date.toDateString() === today.toDateString()
      }
    })
  })()

  const weeklyInterviewTotal = weeklyActivity.reduce(
      (total, day) => total + day.count,
      0
  )

  const maxWeeklyActivity = Math.max(
      ...weeklyActivity.map(day => day.count),
      1
  )

  const preparationProgress = Math.min(
      100,
      Math.max(0, Number(performance.overallAverageScore || 0) * 10)
  )

  // Interview type performance
  const interviewTypePerformance = [
    'Technical',
    'HR',
    'Behavioral',
    'Other'
  ].map(type => {
    const matchingInterviews = completedInterviews.filter(interview => {
      const interviewType = (interview.interviewType || '')
          .toLowerCase()
          .trim()

      if (type === 'Other') {
        return !['technical', 'hr', 'behavioral'].some(
            knownType => interviewType.includes(knownType)
        )
      }

      return interviewType.includes(type.toLowerCase())
    })

    const totalScore = matchingInterviews.reduce(
        (sum, interview) => sum + (Number(interview.averageScore) || 0),
        0
    )

    return {
      type,
      totalInterviews: matchingInterviews.length,
      averageScore: matchingInterviews.length
          ? Number((totalScore / matchingInterviews.length).toFixed(2))
          : 0
    }
  })

  // Fetch overall performance
  useEffect(() => {
    if (!isAuthenticated) return

    const fetchPerformance = async () => {
      setPerformanceLoading(true)

      try {
        const accessToken = sessionStorage.getItem('accessToken')

        const response = await fetch(
            `${API_BASE_URL}/interview/overall-performance`,
            {
              method: 'GET',
              headers: {
                Authorization: `Bearer ${accessToken}`
              }
            }
        )

        if (!response.ok) {
          throw new Error('Failed to fetch performance data')
        }

        const data = await response.json()

        setPerformance({
          totalInterviews: data.totalInterviews ?? 0,
          totalQuestionsAttempted: data.totalQuestionsAttempted ?? 0,
          overallAverageScore: data.overallAverageScore ?? 0,
          highestScore: data.highestScore ?? 0
        })
      } catch (error) {
        console.error('Performance API error:', error)
      } finally {
        setPerformanceLoading(false)
      }
    }

    fetchPerformance()
  }, [isAuthenticated, dataRefreshKey])

  // Fetch interview history and AI insights
  useEffect(() => {
    if (!isAuthenticated) return

    const fetchHistory = async () => {
      setHistoryLoading(true)

      try {
        const accessToken = sessionStorage.getItem('accessToken')

        const response = await fetch(
            `${API_BASE_URL}/interview/history`,
            {
              method: 'GET',
              headers: {
                Authorization: `Bearer ${accessToken}`
              }
            }
        )

        if (!response.ok) {
          throw new Error('Failed to fetch interview history')
        }

        const data = await response.json()

        setRecentInterviews(Array.isArray(data) ? data : [])
      } catch (error) {
        console.error('Interview history API error:', error)
        setRecentInterviews([])
      } finally {
        setHistoryLoading(false)
      }

      // Fetch AI Performance Insights
      try {
        const accessToken = sessionStorage.getItem('accessToken')

        const insightsResponse = await fetch(
            `${API_BASE_URL}/interview/performance-insights`,
            {
              method: 'GET',
              headers: {
                Authorization: `Bearer ${accessToken}`
              }
            }
        )

        if (!insightsResponse.ok) {
          throw new Error('Failed to fetch performance insights')
        }

        const insightsData = await insightsResponse.json()

        setPerformanceInsights({
          strengths: Array.isArray(insightsData.strengths)
              ? insightsData.strengths
              : [],
          weaknesses: Array.isArray(insightsData.weaknesses)
              ? insightsData.weaknesses
              : [],
          recommendations: Array.isArray(insightsData.recommendations)
              ? insightsData.recommendations
              : []
        })
      } catch (error) {
        console.error('Performance Insights API error:', error)

        setPerformanceInsights({
          strengths: [],
          weaknesses: [],
          recommendations: []
        })
      }
    }

    fetchHistory()
  }, [isAuthenticated, dataRefreshKey])

  // Navigation
  const navigation = [
    { name: 'Dashboard', icon: '⌂' },
    { name: 'New Interview', icon: '＋' },
    { name: 'Interview History', icon: '▤' },
    { name: 'Performance', icon: '▥' }
  ]

  // Navigate to page
  const navigateTo = (page) => {
    setActivePage(page)
    setMobileSidebarOpen(false)
    setIsNotificationOpen(false)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // Mark single notification as read
  const handleMarkRead = async (notificationId) => {
    try {
      const accessToken = sessionStorage.getItem('accessToken')

      const response = await fetch(
          `${API_BASE_URL}/notifications/${notificationId}/read`,
          {
            method: 'PUT',
            headers: {
              Authorization: `Bearer ${accessToken}`
            }
          }
      )

      if (!response.ok) {
        throw new Error('Failed to mark notification as read')
      }

      setNotifications(previous =>
          previous.map(notification =>
              notification.id === notificationId
                  ? { ...notification, read: true }
                  : notification
          )
      )
    } catch (error) {
      console.error('Mark notification read error:', error)
    }
  }

  // Mark all notifications as read
  const handleMarkAllRead = async () => {
    try {
      const accessToken = sessionStorage.getItem('accessToken')

      const unreadNotifications = notifications.filter(
          notification => !notification.read
      )

      const responses = await Promise.all(
          unreadNotifications.map(notification =>
              fetch(
                  `${API_BASE_URL}/notifications/${notification.id}/read`,
                  {
                    method: 'PUT',
                    headers: {
                      Authorization: `Bearer ${accessToken}`
                    }
                  }
              )
          )
      )

      if (responses.some(response => !response.ok)) {
        throw new Error('Failed to mark all notifications as read')
      }

      setNotifications(previous =>
          previous.map(notification => ({
            ...notification,
            read: true
          }))
      )
    } catch (error) {
      console.error('Mark all notifications read error:', error)
    }
  }

  // Start new interview
  const handleInterviewStart = (interview) => {
    setActiveInterview(interview)
    navigateTo('Live Interview')
  }

  // Start Smart Practice
  const handleStartSmartPractice = (topic, taskId) => {
    setPracticeTopic(topic)
    setPracticeTaskId(taskId ?? null)
    navigateTo('Smart Practice')
  }

  // Mark Improvement Roadmap task as completed
  const handlePracticeComplete = async (taskId) => {
    if (!taskId) return

    try {
      const accessToken = sessionStorage.getItem('accessToken')

      const response = await fetch(
          `${API_BASE_URL}/interview/improvement-roadmap/tasks/${taskId}/status`,
          {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${accessToken}`
            },
            body: JSON.stringify({
              status: 'COMPLETED'
            })
          }
      )

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
            data.message ||
            data.error ||
            'Unable to update roadmap task.'
        )
      }

      console.log(`Roadmap task ${taskId} marked as completed.`)

    } catch (error) {
      console.error('Roadmap completion error:', error)

      alert(
          error.message ||
          'Practice completed, but roadmap status could not be updated.'
      )
    }
  }

  // Resume existing interview
  const handleResumeInterview = async (interview) => {
    if (!interview?.sessionId) {
      alert('Interview session ID not found.')
      return
    }

    try {
      const accessToken = sessionStorage.getItem('accessToken')

      const response = await fetch(
          `${API_BASE_URL}/interview/resume/${interview.sessionId}`,
          {
            method: 'GET',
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
            'Unable to resume this interview.'
        )
      }

      setActiveInterview({
        ...data,
        resumeMode: true
      })

      navigateTo('Live Interview')
    } catch (error) {
      console.error('Resume interview error:', error)
      alert(error.message || 'Could not resume interview.')
    }
  }

  // Handle interview completion
  const handleInterviewComplete = async () => {
    const completedInterview = activeInterview

    try {
      const accessToken = sessionStorage.getItem('accessToken')

      const response = await fetch(
          `${API_BASE_URL}/notifications`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${accessToken}`
            },
            body: JSON.stringify({
              title: 'Interview Completed!',
              message: `Your ${completedInterview?.role || 'mock'} interview has been completed successfully.`,
              icon: '🎉'
            })
          }
      )

      if (!response.ok) {
        throw new Error('Failed to create interview notification')
      }

      const notification = await response.json()

      setNotifications(previous => [
        normalizeNotification(notification),
        ...previous
      ])
    } catch (error) {
      console.error('Interview notification error:', error)
    } finally {
      setActiveInterview(null)
      setDataRefreshKey(previous => previous + 1)
      navigateTo('Dashboard')
    }
  }

  // Logout
  const handleLogout = async () => {
    const refreshToken = sessionStorage.getItem('refreshToken')

    try {
      const response = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ refreshToken })
      })

      if (!response.ok) {
        console.error(
            'Backend logout failed:',
            await response.text()
        )
      }
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      sessionStorage.removeItem('accessToken')
      sessionStorage.removeItem('refreshToken')

      setIsAuthenticated(false)
      setCurrentUser(null)
      setActivePage('Dashboard')
      setSelectedInterview(null)
      setActiveInterview(null)
      setPracticeTopic('')
      setPracticeTaskId(null)
      setRecentInterviews([])
      setNotifications([])
      setSidebarCollapsed(false)
      setMobileSidebarOpen(false)

      setPerformance({
        totalInterviews: 0,
        totalQuestionsAttempted: 0,
        overallAverageScore: 0,
        highestScore: 0
      })

      setPerformanceInsights({
        strengths: [],
        weaknesses: [],
        recommendations: []
      })
    }
  }

  // Authentication check
  if (!isAuthenticated) {
    return <Auth onLogin={() => setIsAuthenticated(true)} />
  }

  // New Interview page
  if (activePage === 'New Interview') {
    return (
        <div className="app-layout">
          <main className="main-content">
            <NewInterview
                onBack={() => navigateTo('Dashboard')}
                onInterviewStart={handleInterviewStart}
            />
          </main>
        </div>
    )
  }

  // Live Interview page
  if (activePage === 'Live Interview' && activeInterview) {
    if (activeInterview.interviewMode === 'voice') {
      return (
          <VoiceInterviewRoom
              interview={activeInterview}
              onInterviewComplete={handleInterviewComplete}
              onBack={() => {
                setActiveInterview(null)
                navigateTo('Dashboard')
              }}
          />
      )
    }

    return (
        <InterviewRoom
            interview={activeInterview}
            onInterviewComplete={handleInterviewComplete}
        />
    )
  }

  // Interview Details page
  if (activePage === 'Interview Details' && selectedInterview) {
    return (
        <div className="app-layout">
          <main className="main-content">
            <InterviewDetails
                interview={selectedInterview}
                onBack={() => navigateTo('Interview History')}
            />
          </main>
        </div>
    )
  }

  // Smart Practice page
  if (activePage === 'Smart Practice') {
    return (
        <div className="app-layout">
          <main className="main-content">
            <SmartPractice
                practiceTopic={practiceTopic}
                practiceTaskId={practiceTaskId}
                onPracticeComplete={handlePracticeComplete}
                onBack={() => navigateTo('Performance')}
            />
          </main>
        </div>
    )
  }

  // Format interview date
  const formatDate = (dateValue) => {
    if (!dateValue) return '—'

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) return '—'

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  // Dashboard
  return (
      <div
          className={`app-layout ${
              sidebarCollapsed ? 'sidebar-collapsed' : ''
          } ${
              mobileSidebarOpen ? 'mobile-sidebar-open' : ''
          }`}
      >
        {/* Mobile sidebar backdrop */}
        {mobileSidebarOpen && (
            <button
                className="sidebar-backdrop"
                aria-label="Close navigation menu"
                onClick={closeMobileSidebar}
            />
        )}

        {/* Sidebar */}
        <aside className="sidebar">

          {/* Brand */}
          <div className="brand">
            <div className="brand-logo">M</div>

            <span className="brand-name">
            MockMate <span className="brand-highlight">AI</span>
          </span>
          </div>

          <div className="sidebar-label">MENU</div>

          {/* Navigation */}
          <nav className="navigation">
            {navigation.map(item => (
                <button
                    key={item.name}
                    className={`nav-item ${
                        activePage === item.name ? 'active' : ''
                    }`}
                    onClick={() => navigateTo(item.name)}
                    title={sidebarCollapsed ? item.name : undefined}
                >
                  <span className="nav-icon">{item.icon}</span>

                  <span className="nav-item-text">
                {item.name}
              </span>

                  {item.name === 'New Interview' && (
                      <span className="nav-new">NEW</span>
                  )}
                </button>
            ))}
          </nav>

          {/* Sidebar Bottom */}
          <div className="sidebar-bottom">

            <div className="help-card">
              <div className="help-icon">✦</div>

              <h3>Need a little help?</h3>

              <p>
                Practice makes progress. Keep preparing for your
                dream job!
              </p>

              <button onClick={() => navigateTo('New Interview')}>
                Start practicing →
              </button>
            </div>

            <div className="sidebar-profile">
              <div className="avatar">{userInitials}</div>

              <div className="profile-details">
                <strong>{displayName}</strong>
                <span>Free Plan</span>
              </div>

              <button
                  className="logout-button"
                  onClick={handleLogout}
                  title="Logout"
                  aria-label="Logout"
              >
                ⇥
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="main-content">

          {/* Topbar */}
          <header className="topbar">

            <div className="topbar-leading">

              {/* Sidebar Toggle */}
              <button
                  className="sidebar-toggle"
                  onClick={handleSidebarToggle}
                  aria-label={
                    mobileSidebarOpen
                        ? 'Close navigation menu'
                        : sidebarCollapsed
                            ? 'Expand sidebar'
                            : 'Collapse sidebar'
                  }
                  title="Toggle navigation"
              >
                ☰
              </button>

              <div className="breadcrumb">
                Workspace <span>/</span>{' '}
                <strong>{activePage}</strong>
              </div>
            </div>

            <div className="topbar-actions">

              {/* Search */}
              <div className="search-box">
                <span>⌕</span>

                <input
                    type="text"
                    placeholder="Search role, type, status..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                />

                <kbd>⌘ K</kbd>
              </div>

              {/* Notifications */}
              <div className="notification-wrapper">
                <button
                    className="notification-button"
                    aria-label="Notifications"
                    onClick={() =>
                        setIsNotificationOpen(previous => !previous)
                    }
                >
                  ♧

                  {notifications.some(
                      notification => !notification.read
                  ) && (
                      <span className="notification-badge">
                    {
                      notifications.filter(
                          notification => !notification.read
                      ).length
                    }
                  </span>
                  )}
                </button>

                {isNotificationOpen && (
                    <NotificationPanel
                        notifications={notifications}
                        onMarkRead={handleMarkRead}
                        onMarkAllRead={handleMarkAllRead}
                        onClose={() => setIsNotificationOpen(false)}
                    />
                )}
              </div>

              <div className="top-avatar">{userInitials}</div>
            </div>
          </header>

          {/* Dashboard Container */}
          <div className="dashboard-container">

            {/* Interview History */}
            {activePage === 'Interview History' ? (

                <InterviewHistory
                    interviews={filteredInterviews}
                    loading={historyLoading}
                    onBack={() => navigateTo('Dashboard')}
                    onInterviewSelect={interview => {
                      setSelectedInterview(interview)
                      navigateTo('Interview Details')
                    }}
                    onResumeInterview={handleResumeInterview}
                />

            ) : activePage === 'Performance' ? (

                /* PERFORMANCE PAGE */

                <div className="performance-page">

                  {/* Performance Header */}
                  <section className="performance-page-header">
                    <div>
                  <span className="performance-eyebrow">
                    <span className="performance-eyebrow-dot"></span>
                    YOUR PERSONAL ANALYTICS
                  </span>

                      <h1>
                        My <span>Performance</span>
                      </h1>

                      <p>
                        Track your progress, understand your strengths,
                        and build the skills needed to succeed in interviews.
                      </p>
                    </div>

                    <div className="performance-header-badge">
                      <span>✦</span>
                      AI Powered Insights
                    </div>
                  </section>

                  {/* Interview Score Trend */}
                  <section className="performance-chart-section">
                    <PerformanceChart
                        interviews={completedInterviews}
                    />
                  </section>

                  {/* Interview Type Comparison */}
                  <section className="performance-comparison-section">
                    <InterviewTypeComparison
                        data={interviewTypePerformance}
                    />
                  </section>

                  {/* AI Performance Insights */}
                  <section className="performance-insights-section">

                    <div className="performance-section-heading">
                      <div>
                        <span>PERSONALIZED ANALYSIS</span>

                        <h2>Your AI Performance Insights</h2>

                        <p>
                          Understand what you do well and where you can improve.
                        </p>
                      </div>
                    </div>

                    <PerformanceInsights
                        insights={performanceInsights}
                    />

                  </section>

                  {/* Improvement Roadmap */}
                  <section className="performance-roadmap-section">
                    <ImprovementRoadmap
                        onPracticeNow={handleStartSmartPractice}
                    />
                  </section>

                </div>

            ) : (

                /* Dashboard Home */
                <>

                  {/* Premium Dashboard Hero */}
                  <section className="dashboard-hero">
                    <div className="hero-content">
                      <div className="hero-eyebrow">
                        <span className="hero-eyebrow-dot"></span>
                        YOUR PERSONAL AI INTERVIEW COACH
                      </div>

                      <h1>
                        Welcome back, <span>{displayName}</span>
                        <span className="wave">✦</span>
                      </h1>

                      <p>
                        Your next opportunity starts with preparation.
                        Practice smarter, improve faster, and get interview-ready
                        with your personal AI coach.
                      </p>

                      <div className="hero-actions">
                        <button
                            className="primary-button"
                            onClick={() => navigateTo('New Interview')}
                        >
                          <span>＋</span>
                          Start New Interview
                        </button>

                        <button
                            className="hero-secondary-button"
                            onClick={() => navigateTo('Performance')}
                        >
                          View Performance
                          <span>↗</span>
                        </button>
                      </div>

                      <div className="hero-date">
                        <span>◷</span>
                        {new Date().toLocaleDateString('en-IN', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </div>
                    </div>

                    <div className="hero-visual">
                      <div className="hero-orbit orbit-one"></div>
                      <div className="hero-orbit orbit-two"></div>

                      <div className="hero-glow"></div>

                      <div className="hero-ai-card">
                        <div className="hero-ai-card-top">
                          <div className="hero-ai-avatar">M</div>
                          <div>
                            <strong>MockMate AI</strong>
                            <span>YOUR AI INTERVIEWER</span>
                          </div>
                          <div className="hero-online-dot"></div>
                        </div>

                        <div className="hero-ai-message">
                          <span>✦</span>
                          Ready to practice?
                        </div>

                        <div className="hero-ai-lines">
                          <span></span>
                          <span></span>
                          <span></span>
                        </div>

                        <div className="hero-ai-footer">
                          <span>AI POWERED PRACTICE</span>
                          <span>✧</span>
                        </div>
                      </div>

                      <div className="hero-floating-chip hero-chip-top">
                        <span>✦</span> Smart Questions
                      </div>

                      <div className="hero-floating-chip hero-chip-bottom">
                        <span>↗</span> Instant AI Feedback
                      </div>
                    </div>
                  </section>

                  {/* Premium Performance Statistics */}
                  <section className="stats-grid premium-stats-grid">

                    {/* Total Interviews */}
                    <div className="stat-card premium-stat-card stat-purple">
                      <div className="stat-card-top">
                        <div className="stat-label-group">
                          <span className="stat-overline">YOUR JOURNEY</span>
                          <span className="stat-title">Total Interviews</span>
                        </div>

                        <div className="stat-icon premium-stat-icon">
                          <span>▤</span>
                        </div>
                      </div>

                      <div className="stat-value premium-stat-value">
                        {performanceLoading ? '...' : performance.totalInterviews}
                      </div>

                      <div className="stat-bottom">
                        <span className="stat-note">Your practice journey</span>
                        <span className="stat-trend-icon">✦</span>
                      </div>

                      <div className="stat-accent-line"></div>
                    </div>

                    {/* Average Score */}
                    <div className="stat-card premium-stat-card stat-green">
                      <div className="stat-card-top">
                        <div className="stat-label-group">
                          <span className="stat-overline">OVERALL PERFORMANCE</span>
                          <span className="stat-title">Average Score</span>
                        </div>

                        <div className="stat-icon premium-stat-icon">
                          <span>↗</span>
                        </div>
                      </div>

                      <div className="stat-value premium-stat-value">
                        {performanceLoading
                            ? '...'
                            : Number(performance.overallAverageScore).toFixed(1)}
                        {!performanceLoading && <span>/10</span>}
                      </div>

                      <div className="stat-bottom">
                        <span className="stat-note">Your overall performance</span>
                        <span className="stat-trend-icon">↗</span>
                      </div>

                      <div className="stat-accent-line"></div>
                    </div>

                    {/* Highest Score */}
                    <div className="stat-card premium-stat-card stat-orange">
                      <div className="stat-card-top">
                        <div className="stat-label-group">
                          <span className="stat-overline">PERSONAL BEST</span>
                          <span className="stat-title">Highest Score</span>
                        </div>

                        <div className="stat-icon premium-stat-icon">
                          <span>✓</span>
                        </div>
                      </div>

                      <div className="stat-value premium-stat-value">
                        {performanceLoading ? '...' : performance.highestScore}
                        {!performanceLoading && <span>/10</span>}
                      </div>

                      <div className="stat-bottom">
                        <span className="stat-note">Your best answer score</span>
                        <span className="stat-trend-icon">★</span>
                      </div>

                      <div className="stat-accent-line"></div>
                    </div>

                    {/* Questions Practiced */}
                    <div className="stat-card premium-stat-card stat-blue">
                      <div className="stat-card-top">
                        <div className="stat-label-group">
                          <span className="stat-overline">LEARNING ACTIVITY</span>
                          <span className="stat-title">Questions Practiced</span>
                        </div>

                        <div className="stat-icon premium-stat-icon">
                          <span>☷</span>
                        </div>
                      </div>

                      <div className="stat-value premium-stat-value">
                        {performanceLoading ? '...' : performance.totalQuestionsAttempted}
                      </div>

                      <div className="stat-bottom">
                        <span className="stat-note">Across all interviews</span>
                        <span className="stat-trend-icon">✧</span>
                      </div>

                      <div className="stat-accent-line"></div>
                    </div>

                  </section>

                  {/* Weekly Activity & AI Recommendations */}
                  <section className="dashboard-insights-grid">

                    {/* Weekly Activity */}
                    <div className="dashboard-panel activity-panel">
                      <div className="panel-heading">
                        <div>
                          <h2>Weekly activity</h2>
                          <p>Your interview practice this week</p>
                        </div>

                        <div className="weekly-total">
                          <strong>{weeklyInterviewTotal}</strong>
                          <span>interviews</span>
                        </div>
                      </div>

                      <div className="activity-chart">
                        {weeklyActivity.map((day, index) => (
                            <div
                                className="activity-day"
                                key={day.label + index}
                            >
                              <div className="activity-bar-area">
                          <span className="activity-count">
                            {day.count > 0 ? day.count : ''}
                          </span>

                                <div
                                    className={`activity-bar ${
                                        day.isToday ? 'today' : ''
                                    }`}
                                    style={{
                                      height: `${Math.max(
                                          day.count > 0 ? 12 : 5,
                                          (day.count / maxWeeklyActivity) * 100
                                      )}%`
                                    }}
                                />
                              </div>

                              <span
                                  className={
                                    day.isToday
                                        ? 'day-label today-label'
                                        : 'day-label'
                                  }
                              >
                          {day.label}
                        </span>
                            </div>
                        ))}
                      </div>
                    </div>

                    {/* Preparation Progress */}
                    <div className="dashboard-panel progress-panel">
                      <div className="panel-heading">
                        <div>
                          <h2>Preparation progress</h2>
                          <p>Based on your average interview score</p>
                        </div>

                        <div className="progress-icon">✦</div>
                      </div>

                      <div className="progress-score">
                        <strong>
                          {performanceLoading
                              ? '...'
                              : `${preparationProgress.toFixed(0)}%`}
                        </strong>

                        <span>Average score progress</span>
                      </div>

                      <div className="progress-track">
                        <div
                            className="progress-fill"
                            style={{
                              width: performanceLoading
                                  ? '0%'
                                  : `${preparationProgress}%`
                            }}
                        />
                      </div>

                      <p className="progress-description">
                        {performance.totalInterviews === 0
                            ? 'Complete your first interview to start tracking your progress.'
                            : 'Keep practicing consistently to improve your interview performance.'}
                      </p>
                    </div>

                    {/* AI Recommendations */}
                    <div className="dashboard-panel recommendation-panel">
                      <div className="panel-heading">
                        <div>
                          <h2>AI recommendations</h2>
                          <p>Suggestions based on your performance</p>
                        </div>

                        <div className="recommendation-icon">✧</div>
                      </div>

                      {performanceInsights.recommendations.length > 0 ? (
                          <div className="recommendation-list">
                            {performanceInsights.recommendations
                                .slice(0, 2)
                                .map((recommendation, index) => (
                                    <div
                                        className="recommendation-item"
                                        key={index}
                                    >
                            <span className="recommendation-bullet">
                              ✦
                            </span>

                                      <p>{recommendation}</p>
                                    </div>
                                ))}
                          </div>
                      ) : (
                          <p className="recommendation-empty">
                            Complete an interview to receive
                            personalized AI recommendations.
                          </p>
                      )}

                      <button
                          className="recommendation-link"
                          onClick={() => navigateTo('Performance')}
                      >
                        Explore performance insights →
                      </button>
                    </div>
                  </section>

                  {/* Main Dashboard Content */}
                  <section className="content-grid">

                    <div className="main-column">

                      {/* Continue Preparation */}
                      <div className="section-heading">
                        <div>
                          <h2>Continue your preparation</h2>

                          <p>
                            Every practice session brings
                            you closer to success.
                          </p>
                        </div>

                        <button
                            className="text-button"
                            onClick={() => navigateTo('Interview History')}
                        >
                          View history →
                        </button>
                      </div>

                      <div className="continue-card">
                        <div className="continue-content">
                          <div className="continue-tag">
                            <span></span> YOUR NEXT STEP
                          </div>

                          <h2>
                            Practice makes
                            <br />
                            you interview-ready.
                          </h2>

                          <p>
                            Take a personalized AI-powered
                            mock interview and discover
                            where you can improve.
                          </p>

                          <button
                              className="continue-button"
                              onClick={() => navigateTo('New Interview')}
                          >
                            Start an Interview
                            <span>→</span>
                          </button>
                        </div>

                        <div className="continue-visual">
                          <div className="visual-circle circle-one"></div>
                          <div className="visual-circle circle-two"></div>
                          <div className="visual-center">AI</div>

                          <div className="visual-chip chip-one">
                            ✦ Smart Questions
                          </div>

                          <div className="visual-chip chip-two">
                            ↗ AI Feedback
                          </div>
                        </div>
                      </div>

                      {/* Recent Interviews */}
                      <div className="section-heading recent-heading">
                        <div>
                          <h2>Recent interviews</h2>

                          <p>
                            Keep track of your latest
                            practice sessions.
                          </p>
                        </div>

                        <button
                            className="text-button"
                            onClick={() => navigateTo('Interview History')}
                        >
                          See all →
                        </button>
                      </div>

                      <div className="recent-table">
                        <div className="table-header">
                          <span>INTERVIEW</span>
                          <span>DATE</span>
                          <span>SCORE</span>
                          <span>STATUS</span>
                        </div>

                        {historyLoading ? (

                            <div className="table-row">
                              <span>Loading interviews...</span>
                            </div>

                        ) : filteredInterviews.length === 0 ? (

                            <div className="table-row">
                        <span>
                          {searchQuery.trim()
                              ? 'No matching interviews found.'
                              : 'No interviews yet. Start your first interview!'}
                        </span>
                            </div>

                        ) : (

                            filteredInterviews
                                .slice(0, 3)
                                .map(interview => (
                                    <div
                                        className="table-row clickable-row"
                                        key={interview.sessionId}
                                        role="button"
                                        tabIndex={0}
                                        aria-label={`View details for ${interview.role} interview`}
                                        onClick={() => {
                                          setSelectedInterview(interview)
                                          navigateTo('Interview Details')
                                        }}
                                        onKeyDown={e => {
                                          if (
                                              e.key === 'Enter' ||
                                              e.key === ' '
                                          ) {
                                            e.preventDefault()
                                            setSelectedInterview(interview)
                                            navigateTo('Interview Details')
                                          }
                                        }}
                                    >
                                      <div className="interview-name">
                                        <div className="interview-icon">
                                          ▤
                                        </div>

                                        <div>
                                          <strong>{interview.role}</strong>
                                          <span>
                                  {interview.interviewType}
                                </span>
                                        </div>
                                      </div>

                                      <span className="table-date">
                              {formatDate(interview.createdAt)}
                            </span>

                                      <strong className="table-score">
                                        {interview.status === 'COMPLETED'
                                            ? `${Number(
                                                interview.averageScore || 0
                                            ).toFixed(1)} / 10`
                                            : 'In Progress'}
                                      </strong>

                                      <span
                                          className={`status-pill ${
                                              interview.status?.toLowerCase() ===
                                              'completed'
                                                  ? 'completed'
                                                  : 'progress'
                                          }`}
                                      >
                              {interview.status || 'Unknown'}
                            </span>
                                    </div>
                                ))

                        )}
                      </div>
                    </div>

                    {/* Right Column */}
                    <aside className="right-column">

                      <div className="section-heading">
                        <div>
                          <h2>Quick actions</h2>
                          <p>What would you like to do?</p>
                        </div>
                      </div>

                      <button
                          className="quick-action"
                          onClick={() => navigateTo('New Interview')}
                      >
                        <div className="quick-icon purple">✦</div>

                        <div>
                          <strong>AI Mock Interview</strong>
                          <span>Practice with AI interviewer</span>
                        </div>

                        <span className="quick-arrow">→</span>
                      </button>

                      <button
                          className="quick-action"
                          onClick={() => navigateTo('Interview History')}
                      >
                        <div className="quick-icon blue">▤</div>

                        <div>
                          <strong>My Interviews</strong>
                          <span>Review your past sessions</span>
                        </div>

                        <span className="quick-arrow">→</span>
                      </button>

                      <button
                          className="quick-action"
                          onClick={() => navigateTo('Performance')}
                      >
                        <div className="quick-icon green">↗</div>

                        <div>
                          <strong>My Performance</strong>
                          <span>Track your improvement</span>
                        </div>

                        <span className="quick-arrow">→</span>
                      </button>

                      {/* Daily Tip */}
                      <div className="tip-card">
                        <div className="tip-title">
                          <span>✦</span> DAILY TIP
                        </div>

                        <h3>Be clear, not complicated.</h3>

                        <p>
                          In interviews, explain your thought
                          process step by step. A clear
                          answer is often better than a
                          complicated one.
                        </p>

                        <span className="tip-footer">
                      A LITTLE PRACTICE GOES A LONG WAY
                    </span>
                      </div>
                    </aside>
                  </section>

                  {/* Footer */}
                  <footer className="dashboard-footer">
                    <span>© 2026 MockMate AI</span>

                    <span>
                  Built to help you succeed in every interview.
                </span>
                  </footer>
                </>
            )}
          </div>
        </main>
      </div>
  )
}

export default App

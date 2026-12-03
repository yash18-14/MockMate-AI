
import { useState } from 'react'
import API_BASE_URL from '../api'
import './Auth.css'

function Auth({ onLogin }) {
    const [isLogin, setIsLogin] = useState(true)
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
    })

    const handleChange = (event) => {
        const { name, value } = event.target

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        setError('')
        setSuccess('')
        setLoading(true)

        try {
            const endpoint = isLogin
                ? '/auth/login'
                : '/auth/register'

            const payload = isLogin
                ? {
                    email: formData.email.trim(),
                    password: formData.password,
                }
                : {
                    ...formData,
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                }

            const response = await fetch(
                `${API_BASE_URL}${endpoint}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(payload),
                }
            )

            if (!response.ok) {
                const message = await response.text()
                throw new Error(message || 'Something went wrong')
            }

            if (isLogin) {
                const data = await response.json()

                sessionStorage.setItem(
                    'accessToken',
                    data.accessToken
                )

                sessionStorage.setItem(
                    'refreshToken',
                    data.refreshToken
                )

                onLogin()
            } else {
                const message = await response.text()

                setSuccess(
                    message || 'Registration successful! Please login.'
                )

                setIsLogin(true)

                setFormData((previous) => ({
                    ...previous,
                    password: '',
                }))
            }
        } catch (err) {
            setError(
                err.message || 'Unable to connect to server'
            )
        } finally {
            setLoading(false)
        }
    }

    const switchMode = () => {
        setIsLogin((previous) => !previous)
        setError('')
        setSuccess('')
    }

    return (
        <div className="auth-page">

            <div className="auth-layout">

                {/* Left Showcase Section */}
                <section className="auth-showcase">

                    <div className="auth-showcase-brand">
                        <div className="auth-logo">M</div>

                        <span>
                            MockMate <span>AI</span>
                        </span>
                    </div>

                    <div className="auth-showcase-content">

                        <span className="auth-showcase-tag">
                            ✦ YOUR PERSONAL AI INTERVIEW COACH
                        </span>

                        <h1>
                            Prepare smarter.
                            <br />
                            <span>Perform better.</span>
                        </h1>

                        <p>
                            Build confidence, sharpen your skills and
                            get interview-ready with AI-powered practice
                            and personalized feedback.
                        </p>

                        <div className="auth-feature-list">

                            <div className="auth-feature">
                                <span className="auth-feature-icon">
                                    ✦
                                </span>

                                <div>
                                    <strong>AI Mock Interviews</strong>
                                    <small>
                                        Practice real interview-style questions
                                    </small>
                                </div>
                            </div>

                            <div className="auth-feature">
                                <span className="auth-feature-icon">
                                    ↗
                                </span>

                                <div>
                                    <strong>Instant AI Feedback</strong>
                                    <small>
                                        Understand your strengths and weaknesses
                                    </small>
                                </div>
                            </div>

                            <div className="auth-feature">
                                <span className="auth-feature-icon">
                                    ▥
                                </span>

                                <div>
                                    <strong>Track Your Progress</strong>
                                    <small>
                                        Measure your improvement over time
                                    </small>
                                </div>
                            </div>

                        </div>
                    </div>

                    <div className="auth-showcase-footer">
                        Your next opportunity starts with better preparation.
                    </div>

                    <div className="auth-glow auth-glow-one"></div>
                    <div className="auth-glow auth-glow-two"></div>

                </section>

                {/* Right Authentication Section */}
                <section className="auth-form-section">

                    <div className="auth-card">

                        {/* Mobile Brand */}
                        <div className="auth-mobile-brand">
                            <div className="auth-logo">M</div>

                            <span>
                                MockMate <span>AI</span>
                            </span>
                        </div>

                        <div className="auth-heading">

                            <span className="auth-welcome-tag">
                                {isLogin ? 'WELCOME BACK' : 'GET STARTED'}
                            </span>

                            <h2>
                                {isLogin
                                    ? 'Welcome back!'
                                    : 'Create your account'}
                            </h2>

                            <p>
                                {isLogin
                                    ? 'Sign in to continue your interview preparation.'
                                    : 'Create an account and start preparing smarter.'}
                            </p>

                        </div>

                        <form onSubmit={handleSubmit}>

                            {!isLogin && (
                                <div className="auth-field">
                                    <label htmlFor="auth-name">
                                        Full Name
                                    </label>

                                    <input
                                        id="auth-name"
                                        type="text"
                                        name="name"
                                        placeholder="Enter your full name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        autoComplete="name"
                                        required
                                    />
                                </div>
                            )}

                            <div className="auth-field">
                                <label htmlFor="auth-email">
                                    Email Address
                                </label>

                                <input
                                    id="auth-email"
                                    type="email"
                                    name="email"
                                    placeholder="you@example.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    autoComplete="email"
                                    required
                                />
                            </div>

                            <div className="auth-field">
                                <label htmlFor="auth-password">
                                    Password
                                </label>

                                <div style={{ position: 'relative' }}>
                                    <input
                                        id="auth-password"
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        autoComplete={
                                            isLogin
                                                ? 'current-password'
                                                : 'new-password'
                                        }
                                        required
                                        minLength={6}
                                        style={{ paddingRight: '75px' }}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(previous => !previous)}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        style={{
                                            position: 'absolute',
                                            right: '12px',
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            background: 'transparent',
                                            border: 'none',
                                            color: '#9274f7',
                                            cursor: 'pointer',
                                            fontSize: '13px',
                                            fontWeight: '600',
                                            padding: '5px'
                                        }}
                                    >
                                        {showPassword ? 'Hide' : 'Show'}
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <p className="auth-error" role="alert">
                                    {error}
                                </p>
                            )}

                            {success && (
                                <p className="auth-success" role="status">
                                    {success}
                                </p>
                            )}

                            <button
                                className="auth-submit"
                                type="submit"
                                disabled={loading}
                            >
                                {loading
                                    ? 'Please wait...'
                                    : isLogin
                                        ? 'Sign In to Your Account'
                                        : 'Create Your Account'}

                                {!loading && <span>→</span>}
                            </button>

                        </form>

                        <div className="auth-switch">
                            {isLogin
                                ? "Don't have an account?"
                                : 'Already have an account?'}

                            <button
                                type="button"
                                onClick={switchMode}
                            >
                                {isLogin ? 'Create account' : 'Sign in'}
                            </button>
                        </div>

                        <div className="auth-security">
                            <span>🔒</span>
                            Your account and interview progress are protected.
                        </div>

                    </div>

                </section>

            </div>

        </div>
    )
}

export default Auth

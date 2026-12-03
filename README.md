# MockMate AI — AI-Powered Interview Preparation Platform

**Practice smarter. Improve faster. Get interview-ready.**

MockMate AI is an AI-powered interview preparation platform that helps candidates practice technical, HR, behavioral, and mixed interviews. It generates interview questions, evaluates submitted answers, tracks performance, and provides personalized improvement insights.

**Live Demo:** https://mockmate-ai-frontend.onrender.com

**Backend:** https://mockmate-ai-backend-us.onrender.com

## Key Features

- **AI Interview Generation:** Generate personalized interview questions based on role, experience, interview type, and difficulty.
- **Multiple Interview Types:** Technical, HR, Behavioral, and Mixed interviews.
- **AI Answer Evaluation:** Receive AI-powered feedback and scores for submitted answers.
- **Interview History:** Review previous interview sessions and results.
- **Performance Analytics:** Track scores and monitor interview performance.
- **Personalized Insights:** Identify strengths, weaknesses, and areas for improvement.
- **Authentication:** Secure registration and login using JWT-based authentication.
- **Notifications:** Stay informed through the notification system.
- **Voice Interview Practice:** Practice interviews with voice-based interaction.
- **Smart Practice:** Improve interview readiness with focused practice features.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Java 21, Spring Boot |
| Database | MySQL / TiDB Cloud |
| Authentication | Spring Security, JWT |
| AI Integration | Google Gemini API |
| Build Tool | Maven |
| Deployment | Render |

## Application Architecture

```text
                 User
                  |
                  v
          React Frontend
                  |
             REST APIs
                  |
                  v
          Spring Boot Backend
             /          \
            v            v
       MySQL / TiDB   Gemini API
            |            |
            v            v
       User Data     AI Questions
       Interview     Answer Evaluation
       History       Feedback
```

## How It Works

1. Create an account or log in.
2. Select your job role and interview preferences.
3. Start an AI-generated mock interview.
4. Answer the questions.
5. Submit your answers for AI evaluation.
6. Review your scores, feedback, and performance insights.

## Getting Started

### Prerequisites

- Java 21
- Node.js and npm
- MySQL database or TiDB Cloud account
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/yash18-14/MockMate-AI.git
cd MockMate-AI
```

### 2. Run the Backend

Configure the required environment variables in your IDE or terminal:

```text
DB_URL=your_database_jdbc_url
DB_USERNAME=your_database_username
DB_PASSWORD=your_database_password
JWT_SECRET=your_secure_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```

Run the Spring Boot application from the project root:

**Windows:**
```bash
.\mvnw.cmd spring-boot:run
```

### 3. Run the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Deployment

MockMate AI is deployed using Render:

- Frontend: Render Static Site
- Backend: Render Web Service
- Database: TiDB Cloud

## Project Goals

The goal of MockMate AI is to make interview preparation more accessible, interactive, and personalized through AI-powered practice and performance analysis.

## Author

**Yash Kumar**

B.Tech Student | Java Backend Development | Full-Stack Development

GitHub: https://github.com/yash18-14

---

*Built with Java, React, Spring Boot, and Google Gemini AI.*
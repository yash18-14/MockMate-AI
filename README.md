# MockMate AI 🎯

**AI-Powered Interview Preparation Platform**

MockMate AI is a full-stack interview preparation platform designed to help candidates practice interviews, improve their communication and technical skills, and track their preparation progress with AI-powered feedback.

The platform combines AI-generated interview questions, voice-based interview practice, answer evaluation, personalized improvement roadmaps, and performance analytics in one place.

## ✨ Features

### 1. AI-Powered Mock Interviews
- Generate interview questions based on role, experience, difficulty, and interview type.
- Supports Technical, HR, Behavioral, and custom interview types.
- Evaluate answers and receive AI-generated feedback.
- Track interview progress and results.

### 2. Voice Interview
- Practice interviews using voice interaction.
- Listen to AI-generated questions.
- Respond using speech recognition.
- Experience adaptive follow-up questions.
- Review completed voice interview reports.

### 3. Smart Practice Mode
- Practice specific topics based on identified improvement areas.
- Generate topic-focused questions.
- Receive AI-powered answer evaluation.
- Track practice results.

### 4. Personalized Improvement Roadmap
- Identify strengths and weaknesses from interview performance.
- Generate personalized improvement tasks.
- Track task progress.
- Start Smart Practice directly from roadmap topics.

### 5. Performance Analytics
- View interview history and individual interview reports.
- Analyze performance across interview types.
- Track scores and improvement trends.
- View AI-generated strengths, weaknesses, and recommendations.

### 6. Authentication and Notifications
- User registration and login.
- JWT-based authentication.
- Refresh token support.
- Password hashing using BCrypt.
- Database-backed notifications and read status.

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, CSS |
| Backend | Java, Spring Boot |
| Database | MySQL |
| AI Integration | Google Gemini API |
| Authentication | Spring Security, JWT, BCrypt |
| Build Tools | Maven, npm |
| Development Tools | IntelliJ IDEA, VS Code |

## 🏗️ Project Architecture

```text
MockMate-AI/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── src/
│   └── main/
│       ├── java/
│       │   └── com/interview/interview/
│       └── resources/
│
├── pom.xml
├── mvnw
├── mvnw.cmd
├── .gitignore
└── README.md
```

## ⚙️ Getting Started

### Prerequisites

Install the following:

- Java JDK 21
- Node.js and npm
- MySQL 8
- Git
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/MockMate-AI.git
cd MockMate-AI
```

Replace `YOUR_USERNAME` with your GitHub username.

### 2. Configure MySQL

Create the database:

```sql
CREATE DATABASE mydb;
```

The application uses Spring Data JPA for database operations.

### 3. Configure Environment Variables

The backend requires these environment variables:

| Variable | Description |
|---|---|
| DB_URL | MySQL JDBC connection URL |
| DB_USERNAME | MySQL username |
| DB_PASSWORD | MySQL password |
| JWT_SECRET | Strong JWT signing secret |
| GEMINI_API_KEY | Google Gemini API key |

Example values for local development:

```text
DB_URL=jdbc:mysql://localhost:3306/mydb
DB_USERNAME=your_mysql_username
DB_PASSWORD=your_mysql_password
JWT_SECRET=your_long_random_secret
GEMINI_API_KEY=your_gemini_api_key
```

**Security:** Never commit actual credentials or API keys to GitHub.

### 4. Run the Backend

From the project root:

**Windows:**

```powershell
.\mvnw.cmd spring-boot:run
```

The backend runs on:

```text
http://localhost:8080
```

Ensure the required environment variables are configured before starting the application.

### 5. Run the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at the Vite development URL, usually:

```text
http://localhost:5173
```

## 🔐 Security

- Passwords are hashed using BCrypt.
- JWT-based authentication protects secured endpoints.
- Refresh tokens support session renewal.
- Sensitive configuration is supplied through environment variables.
- Secret files and build artifacts are excluded through `.gitignore`.

## 🎯 Project Objective

MockMate AI aims to make interview preparation more structured and effective by combining realistic interview practice, AI-driven evaluation, personalized learning recommendations, and performance tracking.

## 👨‍💻 Author

**Yash Kumar**

B.Tech Student | Aspiring Software Developer

---

*Built with Java, Spring Boot, React, MySQL, and Google Gemini AI.*
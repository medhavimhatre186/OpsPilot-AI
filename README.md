# OpsPilot AI – AI-Powered DevOps Monitoring & Automation Platform

OpsPilot AI is an intelligent DevOps monitoring platform designed to monitor system performance, analyze application logs, detect anomalies, and provide AI-powered troubleshooting recommendations.

## Features

- **System Monitoring:** Monitor CPU, memory, and disk usage.
- **Log Analysis:** Analyze logs and identify errors, warnings, and critical events.
- **Anomaly Detection:** Identify unusual system behaviour using Machine Learning.
- **AI-Powered Analysis:** Generate intelligent insights using Ollama.
- **Troubleshooting:** Receive recommendations to resolve system issues.
- **User Authentication:** Secure registration and login with JWT authentication.
- **Password Recovery:** Reset forgotten passwords through email.
- **Analysis History:** Review previous analysis results.
- **Alert Center:** View system alerts.

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS
- Recharts
- Lucide React

### Backend
- Python
- FastAPI
- SQLAlchemy
- JWT Authentication
- SQLite

### AI & Machine Learning
- Ollama
- Scikit-learn
- NumPy
- Pandas

### Tools
- Visual Studio Code
- Git & GitHub
- Postman / Swagger UI

## Project Structure

```text
OpsPilot-AI/
├── backend/
│   ├── main.py
│   ├── auth.py
│   ├── ai_service.py
│   ├── anomaly_detector.py
│   ├── log_analyzer.py
│   ├── troubleshooting.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── alerts.py
│   ├── email_service.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── index.html
├── docs/
├── .gitignore
└── README.md
```

## Local Installation

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd OpsPilot-AI
```

### 2. Backend setup

```bash
cd backend
python -m venv .venv
```

Activate the environment on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your environment variables using `.env.example` as a reference. Never share your real credentials.

Start the backend:

```bash
python -m uvicorn main:app --reload
```

Backend API: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

Configure the frontend API URL for your backend environment before running it.

## Project Objective

The objective of OpsPilot AI is to simplify DevOps monitoring by combining system monitoring, machine learning-based anomaly detection, log analysis, and AI-powered troubleshooting in one platform.

## Future Improvements

- Advanced predictive monitoring
- Real-time notifications
- Cloud deployment and scalability
- Automated incident response
- Enhanced monitoring dashboards

## Author

**Medhavi Rajesh Mhatre**

Computer Engineering Student | Aspiring AI & ML Engineer

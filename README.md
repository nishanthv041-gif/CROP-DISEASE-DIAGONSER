# AI Crop Disease Diagnoser 🌿🤖

A modern, production-ready, full-stack **AI-Powered Crop Disease Diagnoser** web application built with **Next.js (TypeScript + Tailwind CSS)** and **Python FastAPI (SQLAlchemy + PyTorch/Grad-CAM)**.

![Crop Disease AI Diagnoser](https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=1200)

---

## 🌟 Key Features

- **🌾 Deep Neural Pathology Inference**: Trained on the benchmark **PlantVillage** dataset, classifying 38 distinct crop-disease conditions across 9 major crops (Tomato, Potato, Corn/Maize, Apple, Grape, Pepper, Strawberry, Cotton, Rice).
- **🔥 Explainable AI (Grad-CAM Heatmaps)**: Interactive visual heatmap overlay with an opacity slider allowing farmers and agronomists to see the exact leaf lesions and spatial patterns that drove the AI's diagnosis.
- **🔐 Secure Multi-Option Authentication**:
  - **Google Login**: OAuth 2.0 / OpenID Connect token verification.
  - **Phone Number Login**: 6-digit cryptographic OTP generation, bcrypt hashed storage, 5-minute expiry, rate limiting, and 60-second resend cooldown.
  - **JWT Session Security**: Protected route guards and session management.
- **🌐 Bilingual Localization (English & தமிழ்)**: Instant dynamic language switching across the public landing page, dashboard, disease guidance, treatment instructions, and AI chatbot.
- **📸 Dual Image Input**: Drag-and-drop / file browser and **real-time live device camera capture**.
- **🧪 Actionable Treatment Plans**: Biological, organic, and chemical remedy roadmaps, symptom pathology, and prevention guidelines for every detected condition.
- **🤖 AI Agronomist Assistant**: Bilingual interactive conversational chatbot providing 24/7 crop care, fertilizing schedules, and pest mitigation advice.
- **📊 Farmer & Admin Analytics**: Scan history with report exports, prevalence tracking, and an Admin dashboard displaying model precision, recall, F1 score, and system telemetry.

---

## 📁 Project Structure

```text
crop-disease-diagnoser/
├── backend/
│   ├── app/
│   │   ├── api/             # FastAPI REST endpoints (auth, predictions, crops, diseases, assistant, users, admin)
│   │   ├── auth/            # JWT tokens, Google OAuth token verification, Bcrypt OTP engine
│   │   ├── database/        # SQLAlchemy session & seed script for 38 PlantVillage classes
│   │   ├── ml/              # Neural inference service, Grad-CAM heatmap generator, pathology catalog
│   │   ├── models/          # SQLAlchemy ORM models (User, OTP, Crop, Disease, Prediction, Report)
│   │   ├── schemas/         # Pydantic v2 validation models
│   │   ├── config.py        # Pydantic BaseSettings & environment loader
│   │   └── main.py          # FastAPI application & lifespan seeder
│   ├── requirements.txt     # Python backend dependencies
│   ├── .env.example         # Backend environment variables template
│   └── tests/               # Pytest automated API test suite
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx         # Public Landing Page (Hero, Features, How It Works, Crops, About)
│   │   ├── auth/page.tsx    # Dedicated Authentication Page (Google OAuth + Phone OTP)
│   │   └── dashboard/       # Protected Farmer Portal
│   │       ├── page.tsx             # Main Overview Dashboard
│   │       ├── detect/page.tsx      # AI Leaf Disease Detection (Upload, Camera, Grad-CAM)
│   │       ├── history/page.tsx     # Scan history & report exports
│   │       ├── crops/page.tsx       # Supported Crop Encyclopedia
│   │       ├── diseases/page.tsx    # Plant Disease Reference Library
│   │       ├── assistant/page.tsx   # AI Farmer Chatbot (English + Tamil)
│   │       ├── admin/page.tsx       # Admin Analytics & Model Performance
│   │       └── profile/page.tsx     # Farmer Settings & Language Switcher
│   ├── components/          # Reusable UI widgets (GradcamViewer, CameraModal, LanguageToggle, Sidebar, Header)
│   ├── lib/                 # AuthProvider, API Client, i18n English/Tamil Dictionaries
│   ├── types/               # TypeScript interface contracts
│   ├── package.json
│   └── .env.example
│
├── docker-compose.yml       # Production Multi-Container Orchestration (PostgreSQL + FastAPI + Next.js)
└── README.md                # Comprehensive documentation
```

---

## 🚀 Quick Start (Local Development)

### 1. Prerequisites

- **Python**: 3.10, 3.11, or 3.12
- **Node.js**: v18+ (Node v20/v24 recommended) & `npm`
- **PostgreSQL** (Optional — backend automatically uses SQLite fallback if PostgreSQL is not running locally)

---

### 2. Backend Setup

```bash
# Navigate to backend directory
cd crop-disease-diagnoser/backend

# Create and activate Python virtual environment
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# (Optional) Copy environment template
copy .env.example .env

# Run FastAPI Server
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

The backend server will start at: `http://localhost:8000`
- Interactive OpenAPI Swagger Docs: `http://localhost:8000/docs`
- Redoc Documentation: `http://localhost:8000/redoc`
- Health Check: `http://localhost:8000/api/health`

---

### 3. Frontend Setup

```bash
# In a new terminal, navigate to frontend directory
cd crop-disease-diagnoser/frontend

# Install dependencies
npm install

# (Optional) Copy environment template
copy .env.example .env.local

# Run Next.js Development Server
npm run dev
```

The frontend application will start at: `http://localhost:3000`

---

## 🐳 Docker Deployment

To launch the full production stack (PostgreSQL + FastAPI + Next.js) in containers:

```bash
cd crop-disease-diagnoser
docker-compose up --build
```

Services will be available at:
- **Frontend Web App**: `http://localhost:3000`
- **FastAPI Backend API**: `http://localhost:8000`
- **PostgreSQL Database**: `localhost:5432`

---

## 🔑 Authentication Architecture

```text
               Public Landing Page (/)
                         │
                         ▼
        Click "Get Started" / "Sign In"
                         │
                         ▼
           Authentication Page (/auth)
           ┌─────────────────────────┐
           │      Google Login       │
           │           OR            │
           │   Phone Number + OTP    │
           └─────────────────────────┘
                         │
              (Bcrypt Hash Verification)
                         │
                         ▼
             Create JWT Access Token
                         │
                         ▼
        Protected Dashboard (/dashboard)
```

### Phone OTP Demo Credentials
- Any phone number (e.g. `+91 98765 00001` or your personal mobile)
- Click **"Send Verification Code"**
- In development mode, the generated 6-digit OTP is automatically displayed on-screen for instant verification.

### Google Sign-In Demo
- Click **"Demo One-Click Google Login"** on the `/auth` page to instantly authenticate as a demo agriculturalist.

---

## 📡 REST API Reference

### 🔐 Authentication Endpoints
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/google` | Google OAuth token verification and login |
| `POST` | `/api/auth/phone/send-otp` | Generate and dispatch 6-digit OTP with rate-limiting |
| `POST` | `/api/auth/phone/verify-otp` | Verify OTP, register/fetch user, issue JWT token |
| `POST` | `/api/auth/logout` | Invalidate user session |
| `GET` | `/api/auth/me` | Fetch currently authenticated user |

### 🌿 Disease Diagnosis & History
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/predictions` | Upload leaf image, run AI inference, generate Grad-CAM heatmap |
| `GET` | `/api/predictions` | List scan history for authenticated user (with filters) |
| `GET` | `/api/predictions/{id}` | Retrieve comprehensive clinical diagnosis details |
| `DELETE`| `/api/predictions/{id}` | Remove a diagnosis record from history |
| `PUT` | `/api/predictions/{id}/notes` | Update farmer field notes on a diagnosis |

### 🌾 Crop & Disease Encyclopedia
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/crops` | List all supported crop species |
| `GET` | `/api/crops/{id}` | Fetch crop details and recognized disease catalog |
| `GET` | `/api/diseases` | List plant diseases (filter by crop, severity, keyword) |
| `GET` | `/api/diseases/{id}` | Detailed clinical pathology, symptoms, causes & treatments |

### 🤖 AI Farmer Assistant
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/assistant/chat` | Bilingual Q&A with agricultural knowledge base (English & தமிழ்) |

### 🛡️ Admin & User Profiles
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/stats` | System telemetry, accuracy metrics, and disease frequency charts |
| `GET` | `/api/users/me` | Fetch user profile and preferences |
| `PUT` | `/api/users/me` | Update user name, email, or language preference |

---

## 🧪 Running Automated Tests

To run the backend test suite:

```bash
cd crop-disease-diagnoser
$env:PYTHONPATH="crop-disease-diagnoser\backend"
.\venv\Scripts\pytest crop-disease-diagnoser\backend\tests\test_api.py -v
```

All unit and integration tests for Auth, OTP, Predictions, Grad-CAM, Crops, Diseases, and Assistant endpoints are verified.

---

## 📜 License
MIT License. Built for global agricultural resilience and sustainable farming.

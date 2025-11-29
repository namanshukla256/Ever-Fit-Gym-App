# Ever Fit Gym 🏋️

A full-stack gym management web application featuring workout tracking, attendance management, workout analytics, and workout planning.

![React](https://img.shields.io/badge/React-19-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104-green)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-purple)

## Features

- **🔐 User Authentication** - Secure login/register with JWT tokens
- **💪 Workout Tracking** - Log workouts with type, duration, calories, and notes
- **⏰ Attendance System** - Punch in/out to track gym visits
- **📊 Analytics Charts** - Visualize workout distribution with Chart.js
- **📅 Workout Planner** - Plan and schedule future workouts

## Tech Stack

### Frontend

- React 19 + Vite 7
- Tailwind CSS
- React Router
- Chart.js + react-chartjs-2
- Axios
- date-fns

### Backend

- FastAPI
- SQLAlchemy
- SQLite
- Pydantic
- python-jose (JWT)
- passlib (password hashing)

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.8+

### Backend Setup

1. Navigate to the backend directory:

```bash
cd backend
```

2. Create and activate a virtual environment:

```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Run the server:

```bash
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`

- API docs: `http://localhost:8000/docs`

### Frontend Setup

1. Navigate to the frontend directory:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Run the development server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Project Structure

```
Gym App/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/      # Button, Input, Card, Select
│   │   │   └── layout/      # Navbar, Layout
│   │   ├── pages/           # Dashboard, Workouts, Attendance, Charts, Planner
│   │   ├── services/        # API service layer
│   │   ├── context/         # Auth context
│   │   └── hooks/           # useAuth hook
│   └── ...
├── backend/
│   ├── app/
│   │   ├── models/          # SQLAlchemy models
│   │   ├── schemas/         # Pydantic schemas
│   │   ├── routers/         # API route handlers
│   │   └── utils/           # JWT & auth utilities
│   └── ...
└── README.md
```

## API Endpoints

### Authentication

| Method | Endpoint             | Description        |
| ------ | -------------------- | ------------------ |
| POST   | `/api/auth/register` | Register new user  |
| POST   | `/api/auth/login`    | Login, returns JWT |
| GET    | `/api/auth/me`       | Get current user   |

### Workouts

| Method | Endpoint              | Description    |
| ------ | --------------------- | -------------- |
| GET    | `/api/workouts`       | List workouts  |
| POST   | `/api/workouts`       | Create workout |
| PUT    | `/api/workouts/{id}`  | Update workout |
| DELETE | `/api/workouts/{id}`  | Delete workout |
| GET    | `/api/workouts/stats` | Get statistics |

### Attendance

| Method | Endpoint                    | Description    |
| ------ | --------------------------- | -------------- |
| POST   | `/api/attendance/punch-in`  | Punch in       |
| POST   | `/api/attendance/punch-out` | Punch out      |
| GET    | `/api/attendance`           | List history   |
| GET    | `/api/attendance/today`     | Today's status |

### Planner

| Method | Endpoint                   | Description   |
| ------ | -------------------------- | ------------- |
| GET    | `/api/plans`               | List plans    |
| POST   | `/api/plans`               | Create plan   |
| PUT    | `/api/plans/{id}`          | Update plan   |
| DELETE | `/api/plans/{id}`          | Delete plan   |
| PATCH  | `/api/plans/{id}/complete` | Mark complete |

## Screenshots

### Dashboard

View your workout stats, recent activities, and quick punch in/out.

### Workouts

Log new workouts and manage your workout history.

### Attendance

Track your gym visits with punch in/out functionality.

### Charts

Visualize your workout distribution by type.

### Planner

Plan and schedule your future workouts with a weekly calendar view.

## License

MIT License

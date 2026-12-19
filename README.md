# MediCare — Smart Medicine & Healthcare Reminder System

MediCare is a full-stack personal healthcare reminder application. It helps users organize medicine schedules, record reminder statuses (`taken`, `skipped`, or `missed`), and manage upcoming appointments.

## 1. Features

### Authentication
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected routes and user-specific data.
- Logout and session restoration.

### Medicine Reminders
- Add, view, edit, and delete reminders.
- Pause and resume reminders.
- Store medicine names, schedule instructions, reminder times, and notes.
- Record reminder status as taken, skipped, or missed.
- Validate reminder dates.

### Appointments
- Add, view, edit, and delete appointments.
- Track appointment status.
- View upcoming appointments on the dashboard.

### Dashboard and History
- View upcoming reminders and appointments.
- View reminder history.
- Filter history by status.
- Update and delete history records.

## 2. Healthcare Safety Notice

MediCare is a personal reminder and record-keeping tool only.

- It does not diagnose conditions or interpret symptoms.
- It does not prescribe medicines or recommend doses, frequencies, or treatment plans.
- It does not advise users to start, stop, or change medication.
- Users must enter schedule details based on instructions from a qualified healthcare professional or an existing prescription.
- Use fictional sample data during development and demonstrations.
- Do not store real patient data in development or demonstration environments.

**Notification limitation:** The current application displays reminders inside the application. Automatic browser notifications have not been implemented.

## 3. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, JavaScript, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Database integration | Mongoose |
| Authentication | JWT |
| Password security | bcryptjs |
| API communication | Built-in Fetch API |
| Backend module system | CommonJS |

## 4. Project Structure

```text
Medicare/
├── ANTIGRAVITY (2).md
├── README.md
├── .env.example
│
├── client/
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── index.html
│   ├── .env.example
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── ProtectedRoute.jsx
│       │   ├── SafetyNotice.jsx
│       │   ├── StatusMessage.jsx
│       │   └── EmptyState.jsx
│       ├── pages/
│       │   ├── LoginPage.jsx
│       │   ├── RegisterPage.jsx
│       │   ├── DashboardPage.jsx
│       │   ├── RemindersPage.jsx
│       │   ├── HistoryPage.jsx
│       │   └── AppointmentsPage.jsx
│       └── services/
│           └── api.js
│
└── server/
    ├── package.json
    ├── package-lock.json
    ├── server.js
    ├── config/
    │   └── db.js
    ├── controllers/
    │   ├── authController.js
    │   ├── reminderController.js
    │   ├── reminderLogController.js
    │   ├── appointmentController.js
    │   └── dashboardController.js
    ├── middleware/
    │   ├── auth.js
    │   ├── errorHandler.js
    │   └── validate.js
    ├── models/
    │   ├── User.js
    │   ├── MedicineReminder.js
    │   ├── ReminderLog.js
    │   └── Appointment.js
    ├── routes/
    │   ├── authRoutes.js
    │   ├── reminderRoutes.js
    │   ├── reminderLogRoutes.js
    │   ├── appointmentRoutes.js
    │   └── dashboardRoutes.js
    └── utils/
        ├── AppError.js
        ├── asyncHandler.js
        └── jwt.js
```

## 5. Prerequisites

Install the following:

- Node.js
- npm
- MongoDB
- Git (for version control)

## 6. Environment Variables

Create a `.env` file inside the `server/` folder.

Configure these variables:

| Variable | Description |
|---|---|
| PORT | Backend port, normally 5000 |
| CLIENT_URL | Frontend URL, normally http://localhost:5173 |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Private secret used to sign authentication tokens |
| JWT_EXPIRES_IN | Token expiration duration, normally 1d |

Example local MongoDB URI:

```env
MONGO_URI=mongodb://127.0.0.1:27017/medicare
```

Generate a strong JWT secret locally. Never share or commit it.

The frontend can use `VITE_API_URL` in `client/.env`:

```env
VITE_API_URL=http://localhost:5000
```

The application also has a default backend URL, so this frontend variable is optional for the local setup.

**Important:** Never commit `.env` files, database credentials, JWT secrets, or other private information to GitHub.

## 7. Running the Application Locally

Make sure MongoDB is running before starting the backend.

Open two separate PowerShell terminals.

### Terminal 1: Start Backend

```powershell
cd "$HOME\OneDrive\Desktop\Medicare\server"
npm install
npm run dev
```

Expected backend address:

```text
http://localhost:5000
```

### Terminal 2: Start Frontend

```powershell
cd "$HOME\OneDrive\Desktop\Medicare\client"
npm install
npm run dev
```

Open the frontend:

```text
http://localhost:5173/
```

Keep both terminals running while using the application.

## 8. API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend and database health |
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get authenticated user |
| GET | `/api/reminders` | View reminders |
| POST | `/api/reminders` | Create reminder |
| GET | `/api/reminders/:id` | View a reminder |
| PUT | `/api/reminders/:id` | Update reminder |
| PATCH | `/api/reminders/:id` | Update reminder status/details |
| DELETE | `/api/reminders/:id` | Delete reminder |
| GET | `/api/reminder-logs` | View reminder history |
| POST | `/api/reminder-logs` | Record reminder status |
| PUT | `/api/reminder-logs/:id` | Update history entry |
| DELETE | `/api/reminder-logs/:id` | Delete history entry |
| GET | `/api/appointments` | View appointments |
| POST | `/api/appointments` | Create appointment |
| GET | `/api/appointments/:id` | View an appointment |
| PUT | `/api/appointments/:id` | Update appointment |
| DELETE | `/api/appointments/:id` | Delete appointment |
| GET | `/api/dashboard` | Get dashboard information |

Private API endpoints require a valid JWT authentication token.

## 9. Testing and Verification

### Backend health check

Open:

```text
http://localhost:5000/api/health
```

Or run in PowerShell:

```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/health" -TimeoutSec 5
```

Expected response includes:

```json
{
  "status": "ok",
  "service": "medicare-api",
  "database": "connected"
}
```

### Frontend production build

```powershell
cd "$HOME\OneDrive\Desktop\Medicare\client"
npm run build
```

### Verified functionality

The development testing process includes:

- Registration and login.
- Logout and session restoration.
- Medicine reminder management.
- Appointment management.
- Reminder history and status updates.
- Authentication and protected routes.
- User data isolation.
- Invalid and missing authentication tokens.
- Form validation and error handling.
- Frontend and backend integration.

## 10. Development Stages

| Stage | Description | Status |
|---|---|---|
| Stage 1 | Project foundation | Completed |
| Stage 2 | MongoDB and Mongoose integration | Completed |
| Stage 3 | Backend models and APIs | Completed |
| Stage 4 | Authentication and authorization | Completed |
| Stage 5 | Frontend application | Completed |
| Stage 6 | Integration and testing | In progress |
| Stage 7 | Docker, GitHub, and CI/CD | Planned |
| Stage 8 | AWS deployment using VPC and EC2 | Planned |

## 11. Future DevOps Work

The following tasks will be completed separately:

- Git and GitHub version control.
- Dockerfiles and Docker Compose.
- Linux and container management.
- GitHub Actions for CI/CD.
- AWS VPC and EC2 deployment.

These deployment configurations are not part of the current application implementation.
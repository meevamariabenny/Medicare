# MediCare — Smart Medicine & Healthcare Reminder System

MediCare is a full-stack web application designed to help users manage their medicine reminders and healthcare appointments in one place. It provides a simple dashboard where users can organize medicine schedules, track reminder statuses, and manage appointments.

The application is built using React, Node.js, Express.js, and MongoDB. It is containerized using Docker and deployed on AWS EC2 with an automated CI/CD pipeline using GitHub Actions.

## 1. Features

### User Authentication
- User registration and login.
- Secure password hashing using bcryptjs.
- JWT-based authentication.
- Protected routes for authenticated users.
- User session restoration and logout functionality.

### Medicine Reminder Management
- Add, view, edit, and delete medicine reminders.
- Manage medicine names and schedule details.
- Pause and resume reminders.
- Track reminder statuses such as taken, skipped, and missed.
- View reminder history.

### Appointment Management
- Add and manage healthcare appointments.
- Edit and delete appointments.
- Update appointment statuses.
- View appointment details.

### Dashboard
- View medicine reminders and appointments.
- Access important information from a single dashboard.
- Organize healthcare-related records.

### User Data Security
- Each user can access only their own records.
- Authentication and authorization are implemented on the backend.
- User data isolation has been tested using separate accounts.

## 2. Healthcare Safety Notice

MediCare is a personal medicine reminder and healthcare record-management application.

It does not provide medical diagnosis, prescribe medicines, recommend dosages, or replace professional medical advice.

Users should follow instructions provided by qualified healthcare professionals.

## 3. Technology Stack

### Frontend
- React
- Vite
- JavaScript
- HTML5
- CSS3
- React Router
- Fetch API

### Backend
- Node.js
- Express.js
- JavaScript (CommonJS)
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- CORS
- dotenv

### Database
- MongoDB Atlas

### DevOps and Deployment
- Git and GitHub
- Docker
- Docker Compose
- GitHub Actions
- GitHub Container Registry (GHCR)
- AWS EC2
- Linux Ubuntu

## 4. Project Structure

```text
medicare/
│
├── client/
│   ├── Dockerfile
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── package-lock.json
│
├── server/
│   ├── Dockerfile
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── package.json
│   └── package-lock.json
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

## 5. Prerequisites

To run the application locally, the following tools are required:

- Node.js
- npm
- MongoDB Atlas account or MongoDB database
- Git
- Docker Desktop (for containerized execution)

## 6. Environment Variables

The backend uses environment variables for configuration.

Create a `.env` file inside the `server` directory.

Example configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Do not upload actual database credentials or secret keys to GitHub.

The `.env` file is excluded from version control using `.gitignore`.

## 7. Running the Application Locally

### Step 1: Clone the repository

```bash
git clone https://github.com/meevamariabenny/Medicare.git
cd Medicare
```

### Step 2: Install backend dependencies

```bash
cd server
npm install
```

Create and configure the backend `.env` file.

### Step 3: Start the backend

```bash
npm run dev
```

The backend runs on:

`http://localhost:5000`

### Step 4: Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

### Step 5: Start the frontend

```bash
npm run dev
```

The frontend runs on:

`http://localhost:5173`

## 8. API Endpoints

The backend provides REST API endpoints for authentication and healthcare record management.

Main API categories include:

- Authentication — registration and login.
- Medicine reminders — create, retrieve, update, and delete reminders.
- Reminder status — manage taken, skipped, and missed statuses.
- Appointments — create, retrieve, update, and delete appointments.
- Dashboard — access user-related dashboard information.
- Health check — verify backend and database connectivity.

The API is available through the backend server under the `/api` route.

## 9. Testing and Verification

The application was tested for the following functionality:

- User registration and login.
- Authentication and protected routes.
- Medicine reminder creation and management.
- Reminder status updates.
- Appointment creation and management.
- Data persistence after logout and login.
- User data isolation using separate user accounts.
- Backend and database connectivity.
- Frontend and backend Docker builds.
- GitHub Actions workflow execution.
- Deployment of updated application changes to AWS EC2.

## 10. Development Stages

The MediCare project was developed through the following stages:

### Stage 1: Project Planning
- Identified the purpose and requirements of the application.
- Planned the frontend, backend, and database structure.

### Stage 2: Frontend Development
- Developed the user interface using React and Vite.
- Implemented navigation, dashboard, authentication pages, medicine reminders, and appointment pages.

### Stage 3: Backend Development
- Developed REST APIs using Node.js and Express.js.
- Implemented authentication, authorization, and application logic.

### Stage 4: Database Integration
- Integrated MongoDB Atlas using Mongoose.
- Implemented data storage and user-specific records.

### Stage 5: Application Testing
- Tested authentication, medicine reminders, appointments, and data isolation.
- Verified frontend and backend communication.

### Stage 6: Docker Containerization
- Created separate Dockerfiles for frontend and backend.
- Configured Docker Compose for application services.
- Built and tested Docker images.

### Stage 7: CI/CD Pipeline Implementation
- Created a GitHub repository.
- Configured GitHub Actions for automated workflow execution.
- Implemented application build, Docker image creation, and image publishing to GitHub Container Registry.

### Stage 8: AWS Deployment
- Deployed the application on an AWS EC2 instance.
- Configured the application containers on the EC2 server.
- Implemented automated deployment through GitHub Actions.
- Verified the deployed application.

## 11. DevOps Implementation

The MediCare application includes a complete containerization and deployment workflow.

### Docker
- Created a Dockerfile for the frontend.
- Created a Dockerfile for the backend.
- Configured Docker Compose to manage application services.
- Built and ran the application using Docker containers.

### GitHub Repository
- Maintained the project source code using Git.
- Hosted the project in a public GitHub repository.
- Used Git commits and pushes to track project changes.

### GitHub Actions
- Configured the workflow in `.github/workflows/ci.yml`.
- Automated the application build process.
- Built and published Docker images to GitHub Container Registry.
- Configured deployment to AWS EC2 after successful workflow execution.

### AWS EC2 Deployment
- Deployed the MediCare application on an Ubuntu-based AWS EC2 instance.
- Configured frontend and backend containers.
- Connected the backend to MongoDB Atlas.
- Verified the application using its public URL.

### Automatic Deployment
When changes are pushed to the main branch:

1. GitHub Actions starts the workflow.
2. The application build is executed.
3. Docker images are created.
4. Docker images are published to GitHub Container Registry.
5. The EC2 deployment process pulls the updated images.
6. The application containers are updated on the EC2 instance.

This process reduces the need for manual deployment after every code change.

## 12. Live Application

**Live URL:**

http://52.64.74.49:8080

**GitHub Repository:**

https://github.com/meevamariabenny/Medicare

**CI/CD Workflow:**

https://github.com/meevamariabenny/Medicare/actions

## 13. Conclusion

MediCare demonstrates the development and deployment of a full-stack healthcare reminder application using modern web technologies.

The project also demonstrates practical DevOps concepts, including Docker containerization, GitHub version control, automated CI/CD pipelines, Docker image publishing, and AWS EC2 deployment.

The completed application provides a platform for managing personal medicine reminders and healthcare appointments while demonstrating an automated application deployment workflow.
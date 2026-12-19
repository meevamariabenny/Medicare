# MediCare — Smart Medicine & Healthcare Reminder System

## 1. Project Overview

Build a full-stack web application named **MediCare – Smart Medicine & Healthcare Reminder System**.

The application helps users organize medicine schedules, receive reminders, record whether a scheduled reminder was completed, and keep track of appointments. It is a reminder and record-keeping tool only. It must not diagnose conditions, prescribe medicines, recommend doses, or advise users to start, stop, or change treatment.

## 2. Required Technology Stack

### Frontend
- React
- JavaScript only (JS and JSX are allowed)
- Vite
- Responsive, accessible UI

### Backend
- Node.js
- Express.js
- JavaScript only
- **CommonJS only**: use `require()` and `module.exports`
- Do not use ES module `import` / `export` syntax in backend files

### Database
- MongoDB
- Use Mongoose for database access
- Preferred local development setup: run MongoDB in Docker using Docker Compose

### DevOps and deployment (later stages)
- Git and GitHub
- Docker and Docker Compose
- GitHub Actions for CI/CD
- Linux basics
- AWS VPC and AWS EC2
- Optional AWS S3 only if approved and genuinely needed

## 3. Strict Project Rules

1. Use JavaScript only. Do not create TypeScript files (`.ts` or `.tsx`) or configure TypeScript.
2. React components may use `.jsx`; ordinary JavaScript files may use `.js`.
3. Backend must use CommonJS (`require`, `module.exports`).
4. Keep frontend and backend in separate `client/` and `server/` folders.
5. Keep code readable and beginner-friendly, with clear names and helpful comments.
6. Build and test in small stages. Do not jump to the next stage until the user confirms the current stage is complete.
7. Before making significant changes, inspect the existing files. Do not overwrite or delete user work without explaining what will change and receiving approval.
8. Never claim a command, test, build, container, or deployment succeeded unless its result has been checked.
9. Explain commands in simple English and state which folder/terminal they should be run in.
10. Do not expose secrets in source code, logs, screenshots, or chat.

## 4. Suggested Project Structure

Use this structure as a guide. Create files gradually as each stage requires them.

```text
MediCare/
├── ANTIGRAVITY.md
├── README.md
├── .gitignore
├── .env.example
├── docker-compose.yml
├── client/
│   ├── Dockerfile
│   ├── package.json
│   ├── index.html
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       └── main.jsx
├── server/
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js
│   ├── config/
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   └── utils/
└── .github/
    └── workflows/
        └── ci-cd.yml
```

Do not create every file immediately. Follow the staged plan and only add what is needed.

## 5. Application Features

### Core features
- User registration and login.
- Secure password hashing.
- Authenticated, user-specific data.
- Dashboard showing upcoming reminders and appointments.
- Add, view, edit, pause, and delete medicine reminder entries.
- Store the schedule and instructions exactly as entered by the user.
- Record reminder status, such as taken, skipped, or missed, as a personal log.
- Add, view, edit, and delete appointment reminders.
- Show a simple history of reminder records.

### Optional feature
- Organize personal healthcare documents. Do not add this until the core application works and the user approves it.

## 6. Healthcare Safety and Privacy

- This is a reminder and record-keeping application, not a medical advice tool.
- Never generate medicine names, prescriptions, doses, frequencies, or treatment plans.
- Never recommend starting, stopping, increasing, decreasing, or changing medication.
- Users must enter schedule information based on instructions from their qualified healthcare professional or existing prescription.
- Display a clear note that users should follow their healthcare professional's instructions.
- Do not interpret symptoms, diagnose conditions, or make treatment recommendations.
- Use fictional sample data during development and demonstrations.
- Protect user data: authenticate users, authorize access to each user's own records, validate input, and avoid exposing private information in logs.
- Do not store real patient data in development or demonstration environments.

## 7. Backend Requirements

- Create a REST API using Express.
- Use Mongoose models for MongoDB collections.
- Use CommonJS in every backend JavaScript file.
- Load configuration from environment variables.
- Add input validation and centralized error handling.
- Add authentication and authorization middleware before private user data is introduced.
- Provide a simple health-check endpoint, for example `GET /api/health`.
- Keep routes, controllers, models, middleware, and configuration organized.
- Do not hardcode database credentials, tokens, or secrets.

## 8. Frontend Requirements

- Build the interface with React and JavaScript.
- Use reusable components and a clear page structure.
- Make the application responsive for desktop and mobile screens.
- Provide clear loading, success, empty, and error states.
- Connect to the backend through a small API/service layer.
- Read the backend API base URL from a frontend environment variable.
- Never put database credentials or private secrets in frontend code.

## 9. Development Stages

Work through these stages in order. At the end of each stage, summarize what changed, list the commands run, show test results, and wait for the user's approval before continuing.

1. **Project foundation:** inspect the empty project folder, create the basic folder structure and root files, and set up minimal React and Express applications.
2. **MongoDB setup:** run MongoDB locally in Docker Compose, connect the backend with Mongoose, and verify the database connection.
3. **Backend core:** create models and APIs for user accounts, medicine reminder entries, reminder logs, and appointments. Add validation and safe error handling.
4. **Authentication and authorization:** implement secure registration/login, password hashing, and protected routes. Ensure users can only access their own records.
5. **Frontend application:** build the dashboard, medicine reminder forms and lists, reminder history, and appointment pages. Connect them to the API.
6. **Integration and testing:** test frontend, backend, database, API flows, validation, authentication, and user-specific access. Fix issues before proceeding.
7. **Docker and GitHub Actions:** create and test Dockerfiles and Docker Compose for the application; set up a GitHub repository and a CI workflow to build and verify the project.
8. **AWS deployment:** explain the architecture, security, and possible costs first. Deploy to AWS EC2 only after the user gives explicit approval. Configure GitHub Actions deployment only after a successful manual deployment and user approval.

## 10. DevOps Requirements

### Git and GitHub
- Initialize Git only after the user is ready.
- Use meaningful commits.
- Create a useful `.gitignore`.
- Never commit `.env`, credentials, private keys, database dumps, or personal data.
- Provide `.env.example` with placeholder values only.

### Docker
- Create separate Dockerfiles for frontend and backend.
- Use Docker Compose to run the application and local MongoDB.
- Use service names for container-to-container communication.
- Use persistent storage for the MongoDB container where appropriate.
- Verify container status and inspect logs when troubleshooting.
- Explain host URLs versus Docker-internal service URLs.

### GitHub Actions
- Add workflow files under `.github/workflows/`.
- Start with safe CI checks such as dependency installation and build/test commands.
- Keep deployment separate until CI works.
- Store deployment secrets only in GitHub Actions secrets; never ask the user to paste them into chat or commit them.
- Do not claim deployment works without checking the workflow result and live application.

### AWS
- Use AWS EC2 as the deployment target if approved.
- Explain VPC, security groups, SSH access, and required network ports in beginner-friendly language.
- Follow least-privilege security practices.
- Explain that AWS resources may incur charges.
- Do not create resources, enable paid services, or deploy anything without explicit user approval.
- Explain how to stop or remove resources to avoid ongoing costs.

## 11. Testing and Verification

- Test the backend independently from the frontend.
- Test the health endpoint with a reasonable timeout.
- Test the frontend build independently.
- Test MongoDB connectivity.
- Test API requests and error responses.
- Test that one user cannot access another user's records.
- Test Docker containers and service communication.
- Use bounded commands and timeouts for verification. Do not leave development servers running as part of a command that is expected to finish.
- If a server must stay running, start it in a clearly identified terminal and explain how to stop it.
- If a command hangs, inspect it and stop only the relevant process safely; do not delete project files or recreate the project as a troubleshooting shortcut.
- Report exact results and any unverified items honestly.

## 12. README Requirements

The README should explain:
- What MediCare does and its healthcare-safety limitations.
- Technologies used.
- Project folder structure.
- Prerequisites.
- How to configure environment variables using `.env.example`.
- How to run the frontend, backend, and MongoDB locally.
- How to run the project with Docker Compose.
- API health-check URL and useful test commands.
- How to run tests/builds.
- Later, how the GitHub Actions workflow and AWS deployment work.

Do not include real credentials, private URLs, personal information, or real patient data.

## 13. How Antigravity Should Work With the User

The user is a beginner. Be patient and explain each step using simple English.

- Begin by inspecting the current project folder and this instruction file.
- First explain the plan and proposed structure. Do not immediately generate the entire application.
- Work on only one stage at a time.
- Before running commands that install packages, explain what they do and ask for permission when the IDE requests it.
- Give exact commands and identify the terminal directory where each command should run.
- After each meaningful change, run a short, bounded verification.
- Show the actual output or summarize the observed result.
- Stop and ask the user to share errors or confirm completion before moving to the next stage.
- Never delete the project folder, recreate it, or remove files as a way to fix a hanging command.
- Do not run long-lived servers inside a verification command that waits for them to exit. Start servers separately and use short-timeout health checks.
- Do not begin AWS setup or create cloud resources without explaining costs and receiving explicit approval.

**First task:** Inspect the `MediCare` folder and read this file. Explain the requirements, proposed folder structure, development stages, and dependencies. Do not create application files or write code until the user approves the plan.

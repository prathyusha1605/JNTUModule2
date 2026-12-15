# Online Examination and Result Management System — Module II

A full-stack learning project using Angular, Node.js, Express, MongoDB and Mongoose.

## Features
- Student registration and login with JWT authentication
- Password hashing with bcrypt
- Exam listing and MCQ submission
- Automatic score calculation and result persistence
- Admin exam CRUD (create, view, update, delete)
- Contact form and feedback form with server-side validation
- Protected API routes, role checks, Helmet, CORS and rate limiting

## Requirements
- Node.js 18.19+ (or a current LTS release)
- npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- Angular CLI (optional; the frontend can use `npx ng serve`)

## 1. Configure and run the backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and update the values:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/online_exam
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=1d
CLIENT_ORIGIN=http://localhost:4200
ADMIN_NAME=Project Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin@12345
```

Create the initial admin account and sample exam:

```bash
npm run seed
npm run dev
```

Backend runs at `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

The seed script creates an admin account if one does not already exist and adds a sample exam if the database has no exams. Change the sample admin password before using the project beyond local practice.

## 2. Run the Angular frontend

Open a second terminal:

```bash
cd frontend
npm install
npm start
```

Open `http://localhost:4200`.

The Angular app calls the backend at `http://localhost:5000/api`. Change `frontend/src/environments/environment.ts` if your backend runs elsewhere.

## Demo workflow
1. Log in as the seeded admin using the email/password from `.env`.
2. Create or edit an exam in the Admin area.
3. Register a student from the Register page, then log in.
4. Open Exams, answer the questions and submit.
5. View saved results; try the Contact and Feedback forms.

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a student |
| POST | `/api/auth/login` | Public | Login and receive JWT |
| GET | `/api/exams` | Student/Admin | List published exams |
| GET | `/api/exams/:id` | Student/Admin | Get one exam |
| POST | `/api/exams` | Admin | Create exam |
| PUT | `/api/exams/:id` | Admin | Update exam |
| DELETE | `/api/exams/:id` | Admin | Delete exam |
| POST | `/api/results/submit` | Student | Submit answers and save score |
| GET | `/api/results/mine` | Student | View own results |
| GET | `/api/results` | Admin | View all results |
| POST | `/api/contact` | Public | Submit contact message |
| GET | `/api/contact` | Admin | View contact messages |
| POST | `/api/feedback` | Student | Submit feedback |
| GET | `/api/feedback` | Admin | View feedback |

## Important learning notes
- This is a student project starter, not a production examination platform.
- JWT is stored in browser `localStorage` for simple demonstration. For production, prefer secure, HttpOnly cookies and additional CSRF protections.
- Never commit `.env` or real credentials. Use `.env.example` as a template.
- Validate all data on the server; frontend validation alone is not sufficient.
- MongoDB must be running and reachable before starting the backend.

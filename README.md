# Online Proctored Exam System

A premium frontend-based Online Proctored Exam System built with React, Tailwind CSS, and Local Storage.  
This project simulates a modern online examination platform with student, proctor, and admin interfaces, along with client-side proctoring features, animated dashboards, exam management, and result analytics.

## Overview

The Online Proctored Exam System is designed to provide a professional exam-taking experience with a premium 3D-inspired UI. It focuses on responsive design, smooth animations, role-based interfaces, and local data persistence without requiring a backend.

The application includes authentication flows, student and admin dashboards, an interactive exam interface, result analysis, question bank management, and client-side proctoring indicators such as fullscreen tracking, tab-switch detection, and webcam support.

## Key Features

### Authentication
- Login page with premium multi-step UI
- Signup flow with validation and progress indication
- Role selection for Student, Proctor, and Admin
- Remember me functionality
- Password visibility toggle and password strength feedback
- Protected routes for authenticated access

### Student Dashboard
- View scheduled and completed exams
- Interactive exam cards with status indicators
- Statistics cards for performance summary
- Notifications and quick actions
- Calendar and performance overview

### Exam Interface
- Timed online exam environment
- Question palette with visited, answered, and flagged states
- Multiple question types including MCQ, True/False, and Short Answer
- Previous/Next navigation
- Flag for review functionality
- Auto-save behavior using Local Storage
- Auto-submit and exit confirmation modals

### Proctoring Features
- Webcam access and live preview
- Fullscreen monitoring
- Tab switch and window focus detection
- Activity warning alerts
- Local activity logging
- Restricted interactions such as right-click and shortcut blocking

### Results and Analytics
- Animated score reveal
- Pass/Fail status
- Question-wise review
- Section-wise performance breakdown
- Progress charts and trend comparison
- Certificate or report download flow

### Admin / Proctor Dashboard
- Manage exams and questions
- Monitor active student sessions
- View analytics and score trends
- Track suspicious activities
- Access student performance details

### Question Bank
- Add, edit, and delete questions
- Search and filter by category or difficulty
- Question cards with structured display
- Modal-based question management

### UI / UX
- Premium glassmorphism and 3D-inspired design
- Smooth transitions and micro-interactions
- Responsive layout for mobile, tablet, and desktop
- Dark/light theme support
- Modern gradient-based visual system

## Tech Stack

- React
- Vite
- Tailwind CSS
- JavaScript
- React Router
- Local Storage
- Recharts
- Optional browser APIs: MediaRecorder, Fullscreen API, Notifications API

## Folder Structure

```bash
Online-Proctored-Exam-System/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── pages/
│   ├── routes/
│   ├── hooks/
│   ├── utils/
│   ├── context/
│   ├── data/
│   ├── App.jsx
│   └── main.jsx
├── package.json
├── tailwind.config.js
├── vite.config.js
└── README.md
```

## Installation

1. Clone the repository

```bash
git clone https://github.com/roshankum1507-web/FAR-AWAY-HACKATHON-PROJECT.git
```

2. Move into the project folder

```bash
cd FAR-AWAY-HACKATHON-PROJECT
```

3. Install dependencies

```bash
npm install
```

4. Start the development server

```bash
npm run dev
```

## Build for Production

```bash
npm run build
```

## Preview Production Build

```bash
npm run preview
```

## Data Persistence

This project uses Local Storage to persist frontend data without a backend.

Stored data may include:
- User session details
- Role-based login information
- Exam data
- Question bank data
- Exam responses
- Results and analytics
- Theme and interface preferences
- Proctoring logs and warnings

## Use Cases

- Hackathon project submission
- Frontend portfolio project
- UI/UX demonstration for educational platforms
- Practice project for React, Tailwind CSS, and browser APIs
- Simulation of exam and proctoring workflows without backend integration

## Highlights

- Premium 3D-inspired UI design
- Role-based exam platform simulation
- Local-first architecture without backend dependency
- Rich exam workflow and dashboard experience
- Modern responsive design for all screen sizes

## Future Improvements

- Backend integration with Node.js and MongoDB
- Secure authentication with real JWT handling
- Database-based exam and user management
- Real face detection and identity validation
- Cloud storage for recordings and reports
- Real-time proctor dashboard with WebSocket support
- PDF result export and certificate generation
- Deployment with role-based production routing

## Author

**Roshan Kumar**  
Aspiring Full Stack Web Developer

- GitHub: [roshankum1507-web](https://github.com/roshankum1507-web)

## License

This project is created for educational, portfolio, and hackathon purposes.

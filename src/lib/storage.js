const KEYS = {
  USERS: 'opes_users',
  AUTH: 'opes_auth',
  EXAMS: 'opes_exams',
  QUESTIONS: 'opes_questions',
  RESULTS: 'opes_results',
  SESSIONS: 'opes_sessions',
  LOGS: 'opes_logs',
  PREFS: 'opes_prefs',
  NOTIFICATIONS: 'opes_notifications',
}

const fallbackQuestions = [
  {
    id: 'q1',
    examId: 'exam-1',
    type: 'mcq',
    category: 'JavaScript',
    difficulty: 'Medium',
    marks: 2,
    text: 'Which hook is used for side effects in React?',
    options: ['useMemo', 'useEffect', 'useReducer', 'useState'],
    answer: 'useEffect',
  },
  {
    id: 'q2',
    examId: 'exam-1',
    type: 'truefalse',
    category: 'HTML',
    difficulty: 'Easy',
    marks: 1,
    text: 'HTML stands for Hyper Text Markup Language.',
    options: ['True', 'False'],
    answer: 'True',
  },
  {
    id: 'q3',
    examId: 'exam-1',
    type: 'mcq',
    category: 'CSS',
    difficulty: 'Medium',
    marks: 2,
    text: 'Which CSS feature creates a flexible one-dimensional layout?',
    options: ['Grid', 'Flexbox', 'Position', 'Transform'],
    answer: 'Flexbox',
  },
  {
    id: 'q4',
    examId: 'exam-2',
    type: 'mcq',
    category: 'Aptitude',
    difficulty: 'Hard',
    marks: 2,
    text: 'What is 15% of 240?',
    options: ['24', '36', '42', '54'],
    answer: '36',
  },
]

const fallbackExams = [
  {
    id: 'exam-1',
    title: 'Frontend Engineering Assessment',
    date: '2026-06-20',
    duration: 45,
    totalMarks: 30,
    passingScore: 50,
    status: 'Not Started',
    enabled: true,
  },
  {
    id: 'exam-2',
    title: 'Reasoning and Aptitude Exam',
    date: '2026-06-25',
    duration: 30,
    totalMarks: 20,
    passingScore: 45,
    status: 'Not Started',
    enabled: true,
  },
]

const fallbackUsers = [
  {
    id: 'u-student-1',
    name: 'Aarav Sharma',
    email: 'student@opes.com',
    password: 'Student@123',
    role: 'student',
    profile: {
      course: 'B.Tech CSE',
      institution: 'National Technical Institute',
      avatar: '',
    },
  },
  {
    id: 'u-admin-1',
    name: 'Priya Rao',
    email: 'admin@opes.com',
    password: 'Admin@123',
    role: 'admin',
    profile: {
      department: 'Examination Cell',
      institution: 'National Technical Institute',
      avatar: '',
    },
  },
  {
    id: 'u-proctor-1',
    name: 'Kabir Mehta',
    email: 'proctor@opes.com',
    password: 'Proctor@123',
    role: 'proctor',
    profile: {
      shift: 'Morning',
      institution: 'National Technical Institute',
      avatar: '',
    },
  },
]

function read(key, fallback) {
  const value = localStorage.getItem(key)
  if (!value) return fallback

  try {
    return JSON.parse(value)
  } catch {
    return fallback
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function initializeSeedData() {
  if (!localStorage.getItem(KEYS.USERS)) write(KEYS.USERS, fallbackUsers)
  if (!localStorage.getItem(KEYS.EXAMS)) write(KEYS.EXAMS, fallbackExams)
  if (!localStorage.getItem(KEYS.QUESTIONS)) write(KEYS.QUESTIONS, fallbackQuestions)
  if (!localStorage.getItem(KEYS.RESULTS)) write(KEYS.RESULTS, [])
  if (!localStorage.getItem(KEYS.SESSIONS)) write(KEYS.SESSIONS, [])
  if (!localStorage.getItem(KEYS.LOGS)) write(KEYS.LOGS, [])
  if (!localStorage.getItem(KEYS.NOTIFICATIONS)) write(KEYS.NOTIFICATIONS, [])
  if (!localStorage.getItem(KEYS.PREFS)) {
    write(KEYS.PREFS, {
      theme: 'dark',
      language: 'en',
      reducedMotion: false,
    })
  }
}

export function getUsers() {
  return read(KEYS.USERS, [])
}

export function saveUsers(users) {
  write(KEYS.USERS, users)
}

export function getAuth() {
  return read(KEYS.AUTH, null)
}

export function saveAuth(auth) {
  write(KEYS.AUTH, auth)
}

export function clearAuth() {
  localStorage.removeItem(KEYS.AUTH)
}

export function getExams() {
  return read(KEYS.EXAMS, [])
}

export function saveExams(exams) {
  write(KEYS.EXAMS, exams)
}

export function getQuestions() {
  return read(KEYS.QUESTIONS, [])
}

export function saveQuestions(questions) {
  write(KEYS.QUESTIONS, questions)
}

export function getResults() {
  return read(KEYS.RESULTS, [])
}

export function saveResults(results) {
  write(KEYS.RESULTS, results)
}

export function getSessions() {
  return read(KEYS.SESSIONS, [])
}

export function saveSessions(sessions) {
  write(KEYS.SESSIONS, sessions)
}

export function getLogs() {
  return read(KEYS.LOGS, [])
}

export function appendLog(log) {
  const logs = getLogs()
  logs.unshift({
    ...log,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  })
  write(KEYS.LOGS, logs.slice(0, 200))
}

export function getPreferences() {
  return read(KEYS.PREFS, { theme: 'dark', language: 'en', reducedMotion: false })
}

export function savePreferences(prefs) {
  write(KEYS.PREFS, prefs)
}

export function getNotifications() {
  return read(KEYS.NOTIFICATIONS, [])
}

export function pushNotification(message, type = 'info') {
  const notifications = getNotifications()
  notifications.unshift({
    id: crypto.randomUUID(),
    message,
    type,
    read: false,
    createdAt: new Date().toISOString(),
  })
  write(KEYS.NOTIFICATIONS, notifications.slice(0, 40))
}

export function markNotificationsRead() {
  const notifications = getNotifications().map((item) => ({ ...item, read: true }))
  write(KEYS.NOTIFICATIONS, notifications)
}

export function exportAllData() {
  return {
    users: getUsers(),
    exams: getExams(),
    questions: getQuestions(),
    results: getResults(),
    sessions: getSessions(),
    logs: getLogs(),
    preferences: getPreferences(),
    notifications: getNotifications(),
  }
}

export { KEYS }

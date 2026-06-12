import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Flag,
  Fullscreen,
  ShieldAlert,
  Video,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

import {
  appendLog,
  getExams,
  getQuestions,
  getSessions,
  pushNotification,
  saveResults,
  saveSessions,
  getResults,
} from '../lib/storage'

function formatSeconds(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0')
  const seconds = String(totalSeconds % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
}

export default function ExamPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const videoRef = useRef(null)
  const { user } = useAuth()

  const exam = getExams().find((item) => item.id === id)
  const questions = getQuestions().filter((item) => item.examId === id)

  const [timeLeft, setTimeLeft] = useState((exam?.duration ?? 30) * 60)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [visited, setVisited] = useState(new Set([0]))
  const [flagged, setFlagged] = useState(new Set())
  const [warning, setWarning] = useState('')
  const [webcamEnabled, setWebcamEnabled] = useState(false)

  const currentQuestion = questions[currentIndex]

  const answeredCount = Object.keys(answers).length
  const progressPercent = questions.length ? Math.round((answeredCount / questions.length) * 100) : 0

  useEffect(() => {
    // Ensure exam UI is never affected by external browser theme prefs
    document.documentElement.setAttribute('data-theme', 'dark')

    if (!exam) return


    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval)
          handleSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exam])

  useEffect(() => {
    const events = []

    const addWarning = (message) => {
      setWarning(message)
      pushNotification(message, 'warning')
      appendLog({
        userId: user.id,
        examId: id,
        type: 'warning',
        message,
      })

      setTimeout(() => setWarning(''), 3000)
    }

    const handleVisibility = () => {
      if (document.hidden) addWarning('Tab switch detected')
    }

    const handleBlur = () => addWarning('Window focus lost during exam')

    const onContext = (event) => event.preventDefault()

    const onKey = (event) => {
      const blocked =
        event.key === 'F12' ||
        (event.ctrlKey && ['c', 'v', 'x', 'u', 'p'].includes(event.key.toLowerCase())) ||
        (event.ctrlKey && event.shiftKey && ['i', 'j', 'c'].includes(event.key.toLowerCase()))

      if (blocked) {
        event.preventDefault()
        addWarning('Restricted shortcut attempt detected')
      }
    }

    const onCopyPaste = (event) => {
      event.preventDefault()
      addWarning('Copy/Paste is disabled during exam')
    }

    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('blur', handleBlur)
    window.addEventListener('contextmenu', onContext)
    window.addEventListener('keydown', onKey)
    window.addEventListener('copy', onCopyPaste)
    window.addEventListener('paste', onCopyPaste)

    events.push(['visibilitychange', handleVisibility], ['blur', handleBlur])

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('blur', handleBlur)
      window.removeEventListener('contextmenu', onContext)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('copy', onCopyPaste)
      window.removeEventListener('paste', onCopyPaste)
      events.length = 0
    }
  }, [id, user.id])

  useEffect(() => {
    navigator.mediaDevices
      ?.getUserMedia({ video: true, audio: false })
      .then((stream) => {
        if (!videoRef.current) return
        videoRef.current.srcObject = stream
        setWebcamEnabled(true)
      })
      .catch(() => {
        setWebcamEnabled(false)
      })

    return () => {
      const stream = videoRef.current?.srcObject
      if (stream && stream.getTracks) {
        stream.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  useEffect(() => {
    if (!exam || !user) return

    const sessions = getSessions()
    const existing = sessions.find((session) => session.examId === exam.id && session.userId === user.id)

    const payload = {
      id: existing?.id ?? crypto.randomUUID(),
      examId: exam.id,
      userId: user.id,
      answers,
      flagged: Array.from(flagged),
      visited: Array.from(visited),
      updatedAt: new Date().toISOString(),
      progressPercent,
      status: 'In Progress',
    }

    const rest = sessions.filter((session) => session.id !== payload.id)
    saveSessions([payload, ...rest])
  }, [answers, exam, flagged, progressPercent, user, visited])

  const timerState = useMemo(() => {
    if (timeLeft <= 300) return 'critical'
    if (timeLeft <= 600) return 'warning'
    if (timeLeft <= 1800) return 'mild'
    return 'normal'
  }, [timeLeft])

  if (!exam) {
    return <div className="p-10 text-center text-white">Exam not found.</div>
  }

  const setAnswer = (value) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }))
  }

  const jumpTo = (index) => {
    setCurrentIndex(index)
    setVisited((prev) => new Set([...prev, index]))
  }

  const toggleFlag = () => {
    setFlagged((prev) => {
      const next = new Set(prev)
      if (next.has(currentIndex)) next.delete(currentIndex)
      else next.add(currentIndex)
      return next
    })
  }

  const handleSubmit = () => {
    const total = questions.reduce((acc, item) => acc + item.marks, 0)
    const score = questions.reduce((acc, item) => {
      const answer = answers[item.id]
      if (answer && answer === item.answer) return acc + item.marks
      return acc
    }, 0)

    const percentage = total ? Math.round((score / total) * 100) : 0
    const passed = percentage >= exam.passingScore

    const resultPayload = {
      id: crypto.randomUUID(),
      userId: user.id,
      examId: exam.id,
      examTitle: exam.title,
      score,
      total,
      percentage,
      passed,
      answers,
      questions,
      createdAt: new Date().toISOString(),
      timeSpentSeconds: exam.duration * 60 - timeLeft,
    }

    const results = getResults()
    saveResults([resultPayload, ...results])

    const sessions = getSessions().map((session) =>
      session.examId === exam.id && session.userId === user.id
        ? { ...session, status: 'Submitted', submittedAt: new Date().toISOString(), progressPercent: 100 }
        : session,
    )
    saveSessions(sessions)

    navigate(`/student/result/${exam.id}`)
  }

  const requestFullscreen = async () => {
    try {
      // If already in fullscreen, exit it
      if (document.fullscreenElement) {
        await document.exitFullscreen()
        return
      }

      // Otherwise enter fullscreen
      await document.documentElement.requestFullscreen()
    } catch (e) {
      // Prevent crashes/blank UI if browser blocks fullscreen
      setWarning(`Fullscreen error: ${e?.message ?? 'not allowed'}`)
      pushNotification(`Fullscreen error: ${e?.message ?? 'not allowed'}`, 'warning')
    }
  }

  return (
    <div className="min-h-screen px-3 py-3 md:px-6">
      <div className="mx-auto max-w-[1500px] space-y-3">
        <header className="glass-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-300">Exam Running</p>
            <h1 className="font-display text-2xl text-white">{exam.title}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className={`timer-chip ${timerState}`}>
              <Clock3 size={16} /> {formatSeconds(timeLeft)}
            </div>

            <button className="btn-ghost" type="button" onClick={requestFullscreen}>
              {document.fullscreenElement ? <FullscreenExit size={16} /> : <Fullscreen size={16} />} Fullscreen
            </button>
            <button className="btn-danger" type="button" onClick={() => confirm('Exit exam?') && navigate('/student/dashboard')}>
              Exit
            </button>
          </div>

          <div className="w-full rounded-full bg-slate-800">
            <div className="h-2 rounded-full bg-gradient-to-r from-cyan-400 to-pink-400" style={{ width: `${progressPercent}%` }}></div>
          </div>
        </header>

        {warning ? (
          <div className="animate-slide-up rounded-xl border border-amber-300/30 bg-amber-500/15 p-3 text-sm text-amber-100">
            <AlertTriangle className="mr-2 inline" size={16} />
            {warning}
          </div>
        ) : null}

        <div className="grid gap-3 xl:grid-cols-[280px_1fr_320px]">
          <aside className="glass-card p-3">
            <h2 className="font-display text-xl text-white">Question Palette</h2>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {questions.map((question, index) => {
                const answered = Boolean(answers[question.id])
                const isVisited = visited.has(index)
                const isFlagged = flagged.has(index)

                const classes = answered
                  ? 'bg-emerald-500/25 border-emerald-300/40 text-emerald-100'
                  : isFlagged
                    ? 'bg-rose-500/20 border-rose-300/40 text-rose-100'
                    : isVisited
                      ? 'bg-cyan-500/20 border-cyan-300/40 text-cyan-100'
                      : 'bg-slate-800 border-slate-600 text-slate-300'

                return (
                  <button
                    key={question.id}
                    type="button"
                    onClick={() => jumpTo(index)}
                    className={`h-10 rounded-lg border text-sm transition hover:-translate-y-0.5 ${classes}`}
                  >
                    {index + 1}
                  </button>
                )
              })}
            </div>
          </aside>

          <main className="glass-card p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm uppercase tracking-[0.2em] text-slate-300">
                Question {currentIndex + 1} of {questions.length}
              </p>
              <button type="button" className="btn-ghost" onClick={toggleFlag}>
                <Flag size={15} /> {flagged.has(currentIndex) ? 'Unflag' : 'Flag for Review'}
              </button>
            </div>

            <article className="card-3d p-5">
              <h3 className="text-xl text-white">{currentQuestion?.text}</h3>

              <div className="mt-4 space-y-3">
                {(currentQuestion?.options ?? []).map((option) => {
                  const selected = answers[currentQuestion.id] === option
                  return (
                    <label
                      key={option}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm transition ${
                        selected
                          ? 'border-cyan-300/50 bg-cyan-400/15 text-cyan-100'
                          : 'border-slate-700 bg-slate-900/50 text-slate-200 hover:-translate-y-0.5 hover:border-cyan-300/30'
                      }`}
                    >
                      <input
                        type="radio"
                        className="accent-cyan-400"
                        checked={selected}
                        onChange={() => setAnswer(option)}
                      />
                      {option}
                    </label>
                  )
                })}
              </div>
            </article>

            <div className="mt-4 flex justify-between gap-2">
              <button
                type="button"
                onClick={() => jumpTo(Math.max(0, currentIndex - 1))}
                className="btn-ghost"
                disabled={currentIndex === 0}
              >
                <ChevronLeft size={16} /> Previous
              </button>

              {currentIndex < questions.length - 1 ? (
                <button type="button" onClick={() => jumpTo(currentIndex + 1)} className="btn-primary">
                  Next <ChevronRight size={16} />
                </button>
              ) : (
                <button type="button" onClick={handleSubmit} className="btn-primary">
                  Submit Exam
                </button>
              )}
            </div>
          </main>

          <aside className="glass-card p-4">
            <h3 className="font-display text-xl text-white">Proctoring Panel</h3>
            <div className={`mt-4 rounded-xl border p-3 ${webcamEnabled ? 'border-emerald-300/40 bg-emerald-500/10' : 'border-rose-300/40 bg-rose-500/10'}`}>
              <p className="mb-2 text-sm text-slate-200">Webcam status: {webcamEnabled ? 'Active' : 'Permission denied'}</p>
              <div className="relative mx-auto h-40 w-40 overflow-hidden rounded-full border border-cyan-300/40 bg-slate-900">
                <video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
                <Video className="absolute right-2 top-2 text-cyan-300" size={16} />
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-700 bg-slate-900/70 p-3 text-sm text-slate-200">
              <p>Answered: {answeredCount}</p>
              <p>Flagged: {flagged.size}</p>
              <p>Marks / Q: {currentQuestion?.marks ?? 0}</p>
            </div>

            <div className="mt-4 rounded-xl border border-amber-300/40 bg-amber-500/10 p-3 text-sm text-amber-100">
              <ShieldAlert className="mr-2 inline" size={16} />
              Security mode active. Copy-paste, right-click, and common dev-tool shortcuts are blocked.
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

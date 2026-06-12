import { CalendarClock, Play, Trophy } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import AnimatedCounter from '../components/AnimatedCounter'
import AppShell from '../components/AppShell'
import { useAuth } from '../context/AuthContext'
import { getExams, getResults, getNotifications, savePreferences, getPreferences } from '../lib/storage'

export default function StudentDashboardPage() {
  const { user } = useAuth()
  const exams = getExams()
  const results = getResults().filter((result) => result.userId === user.id)
  const notifications = getNotifications().slice(0, 5)
  const prefs = getPreferences()

  const stats = useMemo(() => {
    const total = results.length
    const avg = total ? Math.round(results.reduce((acc, item) => acc + item.percentage, 0) / total) : 0
    const upcoming = exams.filter((exam) => exam.status !== 'Completed').length
    const completed = exams.filter((exam) => exam.status === 'Completed').length

    return [
      { label: 'Total Exams Taken', value: total },
      { label: 'Current Score Average', value: avg, suffix: '%' },
      { label: 'Upcoming Exams', value: upcoming },
      { label: 'Exams Completed', value: completed },
    ]
  }, [exams, results])

  const chartData = results.map((item, index) => ({
    name: `Attempt ${index + 1}`,
    score: item.percentage,
  }))

  return (
    <AppShell
      title="Student Dashboard"
      theme={prefs.theme}
      onToggleTheme={() => savePreferences({ ...prefs, theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
    >
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <article key={item.label} className="card-3d p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-300">{item.label}</p>
            <p className="mt-3 font-display text-4xl text-white">
              <AnimatedCounter value={item.value} suffix={item.suffix || ''} />
            </p>
          </article>
        ))}
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <article className="card-3d p-4">
          <h3 className="font-display text-xl text-white">Scheduled Exams</h3>
          <div className="mt-4 grid gap-3">
            {exams.map((exam) => (
              <div key={exam.id} className="glass-lite flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
                <div>
                  <p className="text-lg text-white">{exam.title}</p>
                  <p className="mt-1 flex items-center gap-2 text-sm text-slate-300">
                    <CalendarClock size={15} /> {exam.date} • {exam.duration} mins
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-cyan-400/15 px-2 py-1 text-xs text-cyan-200">{exam.status}</span>
                  <Link className="btn-primary" to={`/student/exam/${exam.id}`}>
                    <Play size={15} /> Start Exam
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="card-3d p-4">
          <h3 className="font-display text-xl text-white">Notifications</h3>
          <div className="mt-4 space-y-3">
            {notifications.length ? (
              notifications.map((item) => (
                <div key={item.id} className="glass-lite rounded-xl p-3 text-sm text-slate-200">
                  {item.message}
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-300">No notifications yet.</p>
            )}
          </div>
        </article>
      </section>

      <section className="mt-6 card-3d p-4">
        <h3 className="font-display text-xl text-white">Performance Trend</h3>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer>
            <LineChart data={chartData.length ? chartData : [{ name: 'Attempt 1', score: 0 }]}>
              <XAxis dataKey="name" stroke="#93c5fd" />
              <YAxis stroke="#93c5fd" />
              <Tooltip contentStyle={{ background: '#0f172acc', borderRadius: 12, border: '1px solid #334155' }} />
              <Line type="monotone" dataKey="score" stroke="#00D4FF" strokeWidth={3} dot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="mt-6 card-3d p-4">
        <h3 className="font-display text-xl text-white">Exam Calendar</h3>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {Array.from({ length: 28 }).map((_, index) => {
            const day = index + 1
            const hasExam = exams.some((exam) => Number(exam.date.split('-')[2]) === day)
            return (
              <div
                key={day}
                className={`rounded-lg border p-2 text-center text-sm ${
                  hasExam ? 'border-cyan-300/40 bg-cyan-400/10 text-cyan-100' : 'border-slate-700 bg-slate-900/40 text-slate-300'
                }`}
              >
                {day}
              </div>
            )
          })}
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-emerald-300/30 bg-emerald-500/10 p-4 text-emerald-100">
        <div className="flex items-center gap-2">
          <Trophy size={18} />
          <p className="text-sm">Keep up the momentum. Your next exam success is one focused session away.</p>
        </div>
      </section>
    </AppShell>
  )
}

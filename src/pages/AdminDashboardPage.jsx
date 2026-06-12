import { Activity, AlertTriangle, ChartNoAxesCombined, GraduationCap, MonitorDot, UserRound } from 'lucide-react'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import AppShell from '../components/AppShell'
import AnimatedCounter from '../components/AnimatedCounter'
import { getExams, getPreferences, getResults, getSessions, savePreferences } from '../lib/storage'

export default function AdminDashboardPage() {
  const exams = getExams()
  const results = getResults()
  const sessions = getSessions().filter((item) => item.status === 'In Progress')
  const prefs = getPreferences()

  const avgScore = results.length
    ? Math.round(results.reduce((acc, item) => acc + item.percentage, 0) / results.length)
    : 0

  const chartData = exams.map((exam) => {
    const examResults = results.filter((result) => result.examId === exam.id)
    const passRate = examResults.length
      ? Math.round((examResults.filter((item) => item.passed).length / examResults.length) * 100)
      : 0

    return {
      name: exam.title.slice(0, 10),
      score: examResults.length
        ? Math.round(examResults.reduce((acc, item) => acc + item.percentage, 0) / examResults.length)
        : 0,
      passRate,
    }
  })

  return (
    <AppShell
      title="Admin / Proctor Dashboard"
      theme={prefs.theme}
      onToggleTheme={() => savePreferences({ ...prefs, theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
    >
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="card-3d p-4">
          <p className="metric-label">Total Students</p>
          <p className="metric-value"><AnimatedCounter value={Math.max(1, results.length)} /></p>
          <UserRound size={16} className="text-cyan-300" />
        </article>
        <article className="card-3d p-4">
          <p className="metric-label">Active Exams</p>
          <p className="metric-value"><AnimatedCounter value={sessions.length} /></p>
          <MonitorDot size={16} className="text-cyan-300" />
        </article>
        <article className="card-3d p-4">
          <p className="metric-label">Completed Exams</p>
          <p className="metric-value"><AnimatedCounter value={results.length} /></p>
          <GraduationCap size={16} className="text-cyan-300" />
        </article>
        <article className="card-3d p-4">
          <p className="metric-label">Average Score</p>
          <p className="metric-value"><AnimatedCounter value={avgScore} suffix="%" /></p>
          <ChartNoAxesCombined size={16} className="text-cyan-300" />
        </article>
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <article className="card-3d p-4">
          <h3 className="font-display text-xl text-white">Analytics</h3>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <XAxis dataKey="name" stroke="#93c5fd" />
                <YAxis stroke="#93c5fd" />
                <Tooltip contentStyle={{ background: '#0f172acc', border: '1px solid #334155' }} />
                <Bar dataKey="score" fill="#00D4FF" radius={[8, 8, 0, 0]} />
                <Bar dataKey="passRate" fill="#FF006E" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="card-3d p-4">
          <h3 className="font-display text-xl text-white">Suspicious Activity Alerts</h3>
          <div className="mt-4 space-y-3 text-sm text-slate-200">
            {sessions.length ? (
              sessions.map((session) => (
                <div key={session.id} className="rounded-xl border border-amber-300/30 bg-amber-500/10 p-3">
                  <p className="flex items-center gap-2 text-amber-100"><AlertTriangle size={14} /> User {session.userId}</p>
                  <p>Progress: {session.progressPercent}%</p>
                  <p>Status: {session.status}</p>
                </div>
              ))
            ) : (
              <p className="rounded-xl border border-emerald-300/40 bg-emerald-500/10 p-3 text-emerald-100">
                No suspicious activity currently.
              </p>
            )}
          </div>
        </article>
      </section>

      <section className="mt-6 card-3d p-4">
        <h3 className="font-display text-xl text-white">Live Monitoring Grid</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {sessions.length ? (
            sessions.map((session) => (
              <article key={session.id} className="glass-lite rounded-2xl p-3">
                <div className="mb-3 h-16 w-16 rounded-full border border-cyan-300/40 bg-gradient-to-br from-cyan-400/20 to-pink-400/20"></div>
                <p className="text-sm text-white">Student #{session.userId.slice(-4)}</p>
                <p className="text-xs text-slate-300">Exam {session.examId}</p>
                <span className="mt-2 inline-flex rounded-full bg-cyan-500/15 px-2 py-1 text-xs text-cyan-100">
                  <Activity size={12} className="mr-1" /> Active
                </span>
              </article>
            ))
          ) : (
            <p className="text-sm text-slate-300">No students are currently in active exam sessions.</p>
          )}
        </div>
      </section>
    </AppShell>
  )
}

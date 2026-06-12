import { Download, RotateCcw } from 'lucide-react'
import { useMemo } from 'react'
import Confetti from 'react-confetti'
import { Link, useParams } from 'react-router-dom'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { jsPDF } from 'jspdf'
import AppShell from '../components/AppShell'
import AnimatedCounter from '../components/AnimatedCounter'
import { useAuth } from '../context/AuthContext'
import { getPreferences, getResults, savePreferences } from '../lib/storage'

export default function ResultPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const prefs = getPreferences()

  const result = useMemo(
    () => getResults().find((item) => item.userId === user.id && item.examId === id),
    [id, user.id],
  )

  if (!result) {
    return (
      <AppShell
        title="Result"
        theme={prefs.theme}
        onToggleTheme={() => savePreferences({ ...prefs, theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
      >
        <p className="text-slate-300">Result not found for this exam.</p>
      </AppShell>
    )
  }

  const pieData = [
    { name: 'Score', value: result.score },
    { name: 'Remaining', value: Math.max(0, result.total - result.score) },
  ]

  const downloadPdf = () => {
    const doc = new jsPDF()
    doc.setFontSize(18)
    doc.text('Online Proctored Exam Result', 20, 20)
    doc.setFontSize(12)
    doc.text(`Student: ${user.name}`, 20, 35)
    doc.text(`Exam: ${result.examTitle}`, 20, 44)
    doc.text(`Score: ${result.score}/${result.total}`, 20, 53)
    doc.text(`Percentage: ${result.percentage}%`, 20, 62)
    doc.text(`Status: ${result.passed ? 'PASS' : 'FAIL'}`, 20, 71)
    doc.save(`result-${result.examId}.pdf`)
  }

  return (
    <AppShell
      title="Exam Result"
      theme={prefs.theme}
      onToggleTheme={() => savePreferences({ ...prefs, theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
    >
      {result.passed ? <Confetti recycle={false} numberOfPieces={280} /> : null}

      <section className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <article className="card-3d p-5">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-300">Score Reveal</p>
          <h3 className="mt-2 font-display text-4xl text-white">
            <AnimatedCounter value={result.percentage} suffix="%" />
          </h3>
          <p className="mt-2 text-slate-300">
            {result.score} / {result.total} marks • {result.passed ? 'Passed' : 'Failed'}
          </p>

          <div className="mt-4 h-3 rounded-full bg-slate-700">
            <div className={`h-full rounded-full ${result.passed ? 'bg-emerald-400' : 'bg-rose-400'}`} style={{ width: `${result.percentage}%` }}></div>
          </div>

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={downloadPdf} className="btn-primary">
              <Download size={16} /> Download PDF
            </button>
            <Link to={`/student/exam/${id}`} className="btn-ghost">
              <RotateCcw size={16} /> Retake Exam
            </Link>
          </div>
        </article>

        <article className="card-3d p-5">
          <h3 className="font-display text-2xl text-white">Performance Ring</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={pieData} dataKey="value" innerRadius={70} outerRadius={95} paddingAngle={2}>
                  <Cell fill="#00D4FF" />
                  <Cell fill="#334155" />
                </Pie>
                <Tooltip contentStyle={{ background: '#0f172acc', border: '1px solid #334155' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      <section className="mt-6 card-3d p-4">
        <h3 className="font-display text-2xl text-white">Question-wise Analysis</h3>
        <div className="mt-4 space-y-3">
          {result.questions.map((question, index) => {
            const selected = result.answers[question.id]
            const correct = question.answer
            const status = !selected ? 'Unanswered' : selected === correct ? 'Correct' : 'Incorrect'

            return (
              <details key={question.id} className="glass-lite rounded-xl p-3" open={index === 0}>
                <summary className="cursor-pointer text-sm text-white">
                  Q{index + 1}. {question.text} ({status})
                </summary>
                <div className="mt-3 text-sm text-slate-300">
                  <p>Your answer: {selected ?? 'N/A'}</p>
                  <p>Correct answer: {correct}</p>
                  <p>Marks: {question.marks}</p>
                </div>
              </details>
            )
          })}
        </div>
      </section>
    </AppShell>
  )
}

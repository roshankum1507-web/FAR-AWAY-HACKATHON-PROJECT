import { Plus, Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import AppShell from '../components/AppShell'
import { getPreferences, getQuestions, savePreferences, saveQuestions } from '../lib/storage'

const initialForm = {
  text: '',
  category: 'General',
  difficulty: 'Easy',
  marks: 1,
  examId: 'exam-1',
  answer: '',
  options: ['', '', '', ''],
}

export default function QuestionBankPage() {
  const prefs = getPreferences()
  const [questions, setQuestions] = useState(getQuestions())
  const [query, setQuery] = useState('')
  const [filterDifficulty, setFilterDifficulty] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(initialForm)

  const filtered = useMemo(() => {
    return questions.filter((question) => {
      const byQuery = question.text.toLowerCase().includes(query.toLowerCase())
      const byDiff = filterDifficulty === 'All' || question.difficulty === filterDifficulty
      return byQuery && byDiff
    })
  }, [filterDifficulty, query, questions])

  const addQuestion = () => {
    if (!form.text.trim() || !form.answer.trim()) return

    const payload = {
      id: crypto.randomUUID(),
      type: 'mcq',
      ...form,
      options: form.options.filter(Boolean),
      marks: Number(form.marks),
    }

    const next = [payload, ...questions]
    setQuestions(next)
    saveQuestions(next)
    setForm(initialForm)
    setShowModal(false)
  }

  const removeQuestion = (id) => {
    if (!confirm('Delete this question?')) return
    const next = questions.filter((question) => question.id !== id)
    setQuestions(next)
    saveQuestions(next)
  }

  return (
    <AppShell
      title="Question Bank Management"
      theme={prefs.theme}
      onToggleTheme={() => savePreferences({ ...prefs, theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
    >
      <section className="card-3d p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="input-wrap max-w-md flex-1">
            <Search size={16} className="text-cyan-300" />
            <input className="input-field" placeholder="Search questions" value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>

          <select className="input-field max-w-40" value={filterDifficulty} onChange={(event) => setFilterDifficulty(event.target.value)}>
            <option>All</option>
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>

          <button type="button" onClick={() => setShowModal(true)} className="btn-primary">
            <Plus size={16} /> Add Question
          </button>
        </div>

        <div className="mt-4 grid gap-3">
          {filtered.map((question) => (
            <article key={question.id} className="glass-lite rounded-2xl p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-white">{question.text}</p>
                  <div className="mt-2 flex gap-2 text-xs">
                    <span className="rounded-full bg-cyan-500/20 px-2 py-1 text-cyan-100">{question.category}</span>
                    <span className="rounded-full bg-amber-500/20 px-2 py-1 text-amber-100">{question.difficulty}</span>
                    <span className="rounded-full bg-emerald-500/20 px-2 py-1 text-emerald-100">{question.marks} marks</span>
                  </div>
                </div>
                <button type="button" className="btn-danger" onClick={() => removeQuestion(question.id)}>
                  <Trash2 size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {showModal ? (
        <div className="fixed inset-0 z-20 grid place-items-center bg-slate-950/70 p-4">
          <div className="glass-card w-full max-w-xl p-6">
            <h3 className="font-display text-2xl text-white">Add Question</h3>
            <div className="mt-4 space-y-3">
              <input className="input-field" placeholder="Question text" value={form.text} onChange={(event) => setForm((prev) => ({ ...prev, text: event.target.value }))} />
              <div className="grid grid-cols-2 gap-2">
                <input className="input-field" placeholder="Category" value={form.category} onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))} />
                <select className="input-field" value={form.difficulty} onChange={(event) => setForm((prev) => ({ ...prev, difficulty: event.target.value }))}>
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
              </div>

              {form.options.map((option, index) => (
                <input
                  key={index}
                  className="input-field"
                  placeholder={`Option ${index + 1}`}
                  value={option}
                  onChange={(event) =>
                    setForm((prev) => {
                      const nextOptions = [...prev.options]
                      nextOptions[index] = event.target.value
                      return { ...prev, options: nextOptions }
                    })
                  }
                />
              ))}

              <input className="input-field" placeholder="Correct answer" value={form.answer} onChange={(event) => setForm((prev) => ({ ...prev, answer: event.target.value }))} />
              <input className="input-field" type="number" min="1" placeholder="Marks" value={form.marks} onChange={(event) => setForm((prev) => ({ ...prev, marks: event.target.value }))} />
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button type="button" className="btn-ghost" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="button" className="btn-primary" onClick={addQuestion}>
                Save Question
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  )
}

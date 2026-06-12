import { useMemo, useState } from 'react'
import Confetti from 'react-confetti'
import { Link, useNavigate } from 'react-router-dom'
import Background3D from '../components/Background3D'
import { useAuth } from '../context/AuthContext'

const roles = ['student', 'proctor', 'admin']

function validate(form) {
  const errors = {}
  if (!form.name.trim()) errors.name = 'Name is required'
  if (!form.email.includes('@')) errors.email = 'Valid email is required'
  if (form.password.length < 8) errors.password = 'Password should be at least 8 chars'
  if (form.password !== form.confirmPassword) errors.confirmPassword = 'Passwords do not match'
  if (!form.acceptedTerms) errors.acceptedTerms = 'Accept terms to continue'
  return errors
}

export default function SignupPage() {
  const { signup } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [completed, setCompleted] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    acceptedTerms: false,
  })

  const errors = useMemo(() => validate(form), [form])

  const canContinueOne = !errors.name && !errors.email
  const canContinueTwo = !errors.password && !errors.confirmPassword

  const submit = () => {
    if (Object.keys(errors).length > 0) return

    const result = signup(form)
    if (!result.ok) {
      alert(result.message)
      return
    }

    setCompleted(true)
    setTimeout(() => navigate('/login'), 1600)
  }

  return (
    <div className="relative min-h-screen px-4 py-8">
      <Background3D />
      {completed ? <Confetti recycle={false} numberOfPieces={350} /> : null}

      <div className="mx-auto max-w-xl">
        <div className="glass-card p-6 md:p-8">
          <h1 className="font-display text-4xl text-white">Create Account</h1>
          <p className="mt-2 text-slate-300">Multi-step registration with animated validation</p>

          <div className="mt-6 h-2 rounded-full bg-slate-700/80">
            <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-pink-400 transition-all" style={{ width: `${(step / 3) * 100}%` }}></div>
          </div>

          {completed ? (
            <div className="mt-8 rounded-2xl border border-emerald-300/40 bg-emerald-500/10 p-6 text-center text-emerald-100">
              <p className="text-xl">Account created successfully</p>
              <p className="mt-2 text-sm">Redirecting to login...</p>
            </div>
          ) : null}

          {!completed && step === 1 ? (
            <div className="mt-6 space-y-4 animate-slide-up">
              <label className="label">Full Name</label>
              <input
                className="input-field"
                value={form.name}
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="Enter full name"
              />
              {errors.name ? <p className="text-xs text-rose-300">{errors.name}</p> : null}

              <label className="label">Email</label>
              <input
                className="input-field"
                value={form.email}
                onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                placeholder="you@college.edu"
              />
              {errors.email ? <p className="text-xs text-rose-300">{errors.email}</p> : null}

              <button type="button" disabled={!canContinueOne} className="btn-primary w-full" onClick={() => setStep(2)}>
                Continue
              </button>
            </div>
          ) : null}

          {!completed && step === 2 ? (
            <div className="mt-6 space-y-4 animate-slide-up">
              <label className="label">Role</label>
              <div className="grid grid-cols-3 gap-2">
                {roles.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, role }))}
                    className={`rounded-xl border px-3 py-2 text-sm capitalize transition ${
                      form.role === role
                        ? 'border-cyan-300/50 bg-cyan-400/15 text-cyan-100'
                        : 'border-slate-600 bg-slate-900/50 text-slate-300'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>

              <label className="label">Password</label>
              <input
                className="input-field"
                type="password"
                value={form.password}
                onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
                placeholder="Minimum 8 characters"
              />
              {errors.password ? <p className="text-xs text-rose-300">{errors.password}</p> : null}

              <label className="label">Confirm Password</label>
              <input
                className="input-field"
                type="password"
                value={form.confirmPassword}
                onChange={(event) => setForm((prev) => ({ ...prev, confirmPassword: event.target.value }))}
                placeholder="Repeat password"
              />
              {errors.confirmPassword ? <p className="text-xs text-rose-300">{errors.confirmPassword}</p> : null}

              <div className="grid grid-cols-2 gap-3">
                <button type="button" className="btn-ghost" onClick={() => setStep(1)}>
                  Back
                </button>
                <button type="button" disabled={!canContinueTwo} className="btn-primary" onClick={() => setStep(3)}>
                  Continue
                </button>
              </div>
            </div>
          ) : null}

          {!completed && step === 3 ? (
            <div className="mt-6 space-y-4 animate-slide-up">
              <div className="max-h-40 overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900/60 p-3 text-sm text-slate-300">
                By creating an account, you agree to proctored monitoring, browser activity checks, and local storage based data persistence for this demo application.
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-200">
                <input
                  type="checkbox"
                  checked={form.acceptedTerms}
                  onChange={(event) => setForm((prev) => ({ ...prev, acceptedTerms: event.target.checked }))}
                />
                I accept terms and conditions
              </label>
              {errors.acceptedTerms ? <p className="text-xs text-rose-300">{errors.acceptedTerms}</p> : null}

              <div className="grid grid-cols-2 gap-3">
                <button type="button" className="btn-ghost" onClick={() => setStep(2)}>
                  Back
                </button>
                <button type="button" className="btn-primary" onClick={submit}>
                  Create Account
                </button>
              </div>
            </div>
          ) : null}

          <p className="mt-6 text-sm text-slate-300">
            Already registered?{' '}
            <Link to="/login" className="text-cyan-300 hover:text-cyan-200">
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

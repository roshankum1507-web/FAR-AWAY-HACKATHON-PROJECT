import { useMemo, useState } from 'react'
import { Eye, EyeOff, KeyRound, MailCheck, ShieldCheck, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import Background3D from '../components/Background3D'
import { useAuth } from '../context/AuthContext'

const roles = ['student', 'proctor', 'admin']

function getPasswordStrength(password) {
  let score = 0
  if (password.length >= 8) score += 1
  if (/[A-Z]/.test(password)) score += 1
  if (/[0-9]/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  if (score <= 1) return { label: 'Weak', value: 25, color: 'bg-rose-400' }
  if (score <= 2) return { label: 'Fair', value: 50, color: 'bg-amber-400' }
  if (score <= 3) return { label: 'Good', value: 75, color: 'bg-cyan-400' }
  return { label: 'Strong', value: 100, color: 'bg-emerald-400' }
}

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [showPwd, setShowPwd] = useState(false)
  const [remember, setRemember] = useState(true)
  const [otp, setOtp] = useState(['', '', '', ''])
  const [showForgot, setShowForgot] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    email: 'student@opes.com',
    password: 'Student@123',
    role: 'student',
  })

  const strength = useMemo(() => getPasswordStrength(form.password), [form.password])

  const otpComplete = otp.every(Boolean)

  const handleOtp = (index, value) => {
    if (!/^[0-9]?$/.test(value)) return

    const next = [...otp]
    next[index] = value
    setOtp(next)

    if (value && index < 3) {
      const nextInput = document.getElementById(`otp-${index + 1}`)
      if (nextInput) nextInput.focus()
    }
  }

  const handleLogin = async () => {
    setError('')
    setLoading(true)

    await new Promise((resolve) => setTimeout(resolve, 700))

    const result = login({ ...form, remember })
    setLoading(false)

    if (!result.ok) {
      setError(result.message)
      return
    }

    if (form.role === 'student') {
      navigate('/student/dashboard')
    } else {
      navigate('/admin/dashboard')
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-8 md:px-8">
      <Background3D />

      <div className="mx-auto max-w-5xl">
        <div className="mb-8 text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-cyan-300">Premium Proctoring Platform</p>
          <h1 className="font-display text-4xl font-semibold text-white md:text-6xl">Secure Online Exam Portal</h1>
        </div>

        <div className="glass-card relative mx-auto max-w-xl overflow-hidden p-6 md:p-8">
          <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-cyan-400/20 blur-3xl"></div>
          <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-pink-400/20 blur-3xl"></div>

          <div className="relative space-y-6">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-slate-300">
              <span>Multi-step authentication</span>
              <span>Step {step} / 3</span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-slate-700/70">
              <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-pink-400 transition-all" style={{ width: `${(step / 3) * 100}%` }}></div>
            </div>

            <div className="flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900/70 p-1">
              {roles.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, role }))}
                  className={`flex-1 rounded-xl px-3 py-2 text-sm capitalize transition ${
                    form.role === role ? 'bg-cyan-400/20 text-cyan-100 shadow-neon' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>

            {step === 1 && (
              <div className="space-y-4 animate-slide-up">
                <label className="label">Email Verification</label>
                <div className="input-wrap">
                  <MailCheck size={18} className="text-cyan-300" />
                  <input
                    className="input-field"
                    type="email"
                    value={form.email}
                    placeholder="Enter your institutional email"
                    onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={!form.email.includes('@')}
                  className="btn-primary w-full"
                >
                  Continue
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4 animate-slide-up">
                <label className="label">Password</label>
                <div className="input-wrap">
                  <KeyRound size={18} className="text-cyan-300" />
                  <input
                    className="input-field"
                    type={showPwd ? 'text' : 'password'}
                    value={form.password}
                    placeholder="Enter password"
                    maxLength={24}
                    onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
                  />

                  <button type="button" onClick={() => setShowPwd((prev) => !prev)} className="text-slate-300 hover:text-white">
                    {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Password strength</span>
                    <span>{strength.label}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-700">
                    <div className={`h-full rounded-full ${strength.color} transition-all`} style={{ width: `${strength.value}%` }}></div>
                  </div>
                  <p className="text-xs text-slate-400">{form.password.length}/24 characters</p>
                </div>

                <div className="flex items-center justify-between text-sm text-slate-200">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={remember} onChange={() => setRemember((prev) => !prev)} />
                    Remember me
                  </label>

                  <button type="button" onClick={() => setShowForgot(true)} className="text-cyan-300 hover:text-cyan-200">
                    Forgot Password?
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => setStep(1)} className="btn-ghost">
                    Back
                  </button>
                  <button type="button" onClick={() => setStep(3)} className="btn-primary">
                    Continue
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4 animate-slide-up">
                <label className="label">OTP Verification</label>
                <div className="grid grid-cols-4 gap-2">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      id={`otp-${index}`}
                      value={digit}
                      onChange={(event) => handleOtp(index, event.target.value)}
                      className="h-12 rounded-xl border border-slate-600 bg-slate-900/70 text-center text-lg text-white outline-none focus:border-cyan-300"
                      maxLength={1}
                    />
                  ))}
                </div>

                {error ? <p className="rounded-xl bg-rose-400/15 px-3 py-2 text-sm text-rose-200">{error}</p> : null}

                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => setStep(2)} className="btn-ghost">
                    Back
                  </button>
                  <button type="button" disabled={!otpComplete || loading} onClick={handleLogin} className="btn-primary">
                    {loading ? 'Authenticating...' : 'Login Now'}
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-700/80 pt-4">
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <UserRound size={16} />
                Demo: student@opes.com / Student@123
              </div>

              <Link to="/signup" className="text-sm text-cyan-300 hover:text-cyan-200">
                Need an account? Sign up
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button type="button" className="btn-ghost">
                <ShieldCheck size={16} /> Google
              </button>
              <button type="button" className="btn-ghost">
                <ShieldCheck size={16} /> Microsoft
              </button>
            </div>
          </div>
        </div>
      </div>

      {showForgot ? (
        <div className="fixed inset-0 z-20 grid place-items-center bg-slate-950/70 p-4">
          <div className="glass-card w-full max-w-md animate-scale-in p-6">
            <h3 className="font-display text-2xl text-white">Reset Password</h3>
            <p className="mt-2 text-sm text-slate-300">Password reset link will be simulated and shown as success.</p>
            <div className="mt-4 input-wrap">
              <MailCheck size={18} className="text-cyan-300" />
              <input className="input-field" placeholder="Enter registered email" type="email" />
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <button type="button" onClick={() => setShowForgot(false)} className="btn-ghost">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  alert('Reset link sent (simulation).')
                  setShowForgot(false)
                }}
                className="btn-primary"
              >
                Send Link
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

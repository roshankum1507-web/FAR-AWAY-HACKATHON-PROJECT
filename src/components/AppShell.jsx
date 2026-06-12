import { Bell, BookOpen, FileQuestion, Gauge, LogOut, MoonStar, Sun, User2 } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { markNotificationsRead } from '../lib/storage'
import { useAuth } from '../context/AuthContext'

const navByRole = {
  student: [
    { to: '/student/dashboard', label: 'Dashboard', icon: Gauge },
    { to: '/profile', label: 'Profile', icon: User2 },
    { to: '/help', label: 'FAQ / Help', icon: BookOpen },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Admin Dashboard', icon: Gauge },
    { to: '/admin/questions', label: 'Question Bank', icon: FileQuestion },
    { to: '/profile', label: 'Profile', icon: User2 },
  ],
  proctor: [
    { to: '/admin/dashboard', label: 'Proctor Dashboard', icon: Gauge },
    { to: '/admin/questions', label: 'Question Bank', icon: FileQuestion },
    { to: '/profile', label: 'Profile', icon: User2 },
  ],
}

export default function AppShell({ children, title, onToggleTheme, theme }) {
  const { user, logout } = useAuth()
  const location = useLocation()

  const links = navByRole[user?.role] ?? navByRole.student

  return (
    <div className="min-h-screen px-4 py-4 md:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 lg:grid-cols-[270px_1fr]">
        <aside className="glass-card p-4 lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)]">
          <div className="mb-6">
            <p className="text-xs uppercase tracking-[0.2em] text-cyan-300">Online Proctor</p>
            <h1 className="font-display text-2xl font-bold text-white">Exam System</h1>
            <p className="mt-2 text-sm text-slate-300">{user?.name}</p>
          </div>

          <nav className="space-y-2">
            {links.map((item) => {
              const Icon = item.icon
              const active = location.pathname === item.to

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`group flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition ${
                    active
                      ? 'border-cyan-300/50 bg-cyan-400/15 text-cyan-100'
                      : 'border-slate-700/70 bg-slate-900/40 text-slate-200 hover:-translate-y-0.5 hover:border-cyan-200/40 hover:bg-slate-900/70'
                  }`}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <button
            type="button"
            onClick={logout}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-300/40 bg-rose-600/15 px-3 py-2 text-sm text-rose-200 transition hover:bg-rose-500/25"
          >
            <LogOut size={16} /> Logout
          </button>
        </aside>

        <main className="glass-card p-4 md:p-6">
          <header className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h2 className="font-display text-2xl text-white md:text-3xl">{title}</h2>
              <p className="text-sm text-slate-300">Secure local proctored exam workspace</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  markNotificationsRead()
                  alert('Notifications marked as read (stored in localStorage).')
                }}
                className="btn-neo"
              >
                <Bell size={16} />
              </button>

              <button type="button" onClick={onToggleTheme} className="btn-neo">
                {theme === 'dark' ? <Sun size={16} /> : <MoonStar size={16} />}
              </button>
            </div>
          </header>

          {children}
        </main>
      </div>
    </div>
  )
}

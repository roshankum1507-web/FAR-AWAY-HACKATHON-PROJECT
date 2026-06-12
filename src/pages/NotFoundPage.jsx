import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_20%_20%,rgba(0,212,255,0.15),transparent_45%),radial-gradient(circle_at_80%_80%,rgba(255,0,110,0.18),transparent_40%),#0F0F23] p-4">
      <div className="glass-card max-w-lg p-8 text-center">
        <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">404 Error</p>
        <h1 className="mt-3 font-display text-5xl text-white">Page Not Found</h1>
        <p className="mt-2 text-slate-300">The page you requested is unavailable. Return to login to continue.</p>
        <Link to="/login" className="btn-primary mx-auto mt-5 inline-flex">
          Go to Login
        </Link>
      </div>
    </div>
  )
}

import { createContext, useContext, useMemo, useState } from 'react'
import {
  clearAuth,
  getAuth,
  getUsers,
  initializeSeedData,
  saveAuth,
  saveUsers,
} from '../lib/storage'

const AuthContext = createContext(null)

function buildToken(user) {
  return btoa(`${user.id}:${Date.now()}:${Math.random()}`)
}

export function AuthProvider({ children }) {
  initializeSeedData()

  const [session, setSession] = useState(() => getAuth())

  const value = useMemo(() => {
    const login = ({ email, password, role, remember }) => {
      const users = getUsers()
      const user = users.find(
        (item) =>
          item.email.toLowerCase() === email.toLowerCase() &&
          item.password === password &&
          item.role === role,
      )

      if (!user) {
        return { ok: false, message: 'Invalid credentials for selected role.' }
      }

      const auth = {
        token: buildToken(user),
        user,
        remember,
        createdAt: new Date().toISOString(),
      }

      saveAuth(auth)
      setSession(auth)
      return { ok: true, auth }
    }

    const signup = ({ name, email, password, role }) => {
      const users = getUsers()
      const exists = users.some((user) => user.email.toLowerCase() === email.toLowerCase())

      if (exists) {
        return { ok: false, message: 'Email already registered.' }
      }

      const newUser = {
        id: crypto.randomUUID(),
        name,
        email,
        password,
        role,
        profile: {
          institution: 'National Technical Institute',
          course: role === 'student' ? 'B.Tech CSE' : undefined,
        },
      }

      users.push(newUser)
      saveUsers(users)
      return { ok: true }
    }

    const logout = () => {
      clearAuth()
      setSession(null)
    }

    const updateProfile = (patch) => {
      if (!session?.user) return

      const users = getUsers()
      const index = users.findIndex((user) => user.id === session.user.id)
      if (index === -1) return

      const updatedUser = {
        ...users[index],
        ...patch,
        profile: {
          ...users[index].profile,
          ...(patch.profile ?? {}),
        },
      }

      users[index] = updatedUser
      saveUsers(users)

      const nextSession = {
        ...session,
        user: updatedUser,
      }
      saveAuth(nextSession)
      setSession(nextSession)
    }

    return {
      session,
      user: session?.user ?? null,
      isAuthenticated: Boolean(session?.token),
      login,
      signup,
      logout,
      updateProfile,
    }
  }, [session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

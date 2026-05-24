'use client'

import Link from 'next/link'
import { useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { authApi } from '@/lib/api'

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}

const avatars = [
  { initials: 'MS', bg: '#6366F1' },
  { initials: 'JD', bg: '#10B981' },
  { initials: 'AL', bg: '#F59E0B' },
  { initials: 'TK', bg: '#EF4444' },
  { initials: '+',  bg: '#0F172A' },
]

function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  )
}

function LoginForm() {
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [password, setPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  function validateEmail(value: string) {
    if (!value.trim()) return 'Email is required'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address'
    return ''
  }

  async function handleSubmit(e: React.SyntheticEvent) {
    e.preventDefault()
    const eErr = validateEmail(email)
    const pErr = !password ? 'Password is required' : ''
    setEmailError(eErr)
    setPasswordError(pErr)
    if (eErr || pErr) return

    setLoading(true)
    setApiError('')
    try {
      await authApi.login({ email, password })
      const redirect = searchParams.get('redirect') ?? '/jobs'
      window.location.href = redirect
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 grid grid-cols-1 md:grid-cols-2">

      {/* ── Left art panel ── */}
      <div
        className="hidden md:flex flex-col p-12 text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)' }}
      >
        <div
          className="absolute pointer-events-none"
          style={{
            bottom: '-100px', right: '-100px',
            width: 400, height: 400,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(99,102,241,0.4) 0%, transparent 70%)',
          }}
        />

        <div className="relative z-10 flex flex-col h-full min-h-125">
          <div className="text-display-s font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>
            EuroTech
          </div>

          <div className="flex-1" />

          <p className="text-display-m max-w-95 mb-5.5 font-semibold">
            &ldquo;The only board where salary is{' '}
            <span style={{ color: '#818CF8' }}>printed bigger</span>
            {' '}than the title.&rdquo;
          </p>

          <div className="flex items-center">
            <div className="flex">
              {avatars.map((a, i) => (
                <div
                  key={i}
                  className="flex items-center justify-center text-white shrink-0 text-[11px] font-bold"
                  style={{
                    width: 32, height: 32,
                    borderRadius: '50%',
                    border: '2px solid #0F172A',
                    marginLeft: i === 0 ? 0 : -8,
                    background: a.bg,
                    fontFamily: 'var(--font-display)',
                  }}
                >
                  {a.initials}
                </div>
              ))}
            </div>
            <p className="text-body-s font-medium ml-3.5 text-white/80 m-0">
              Join 1 M+ developers
            </p>
          </div>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex items-center justify-center p-12 bg-background">
        <div className="w-full max-w-110">

          <div className="flex gap-1.5 mb-4">
            <Link
              href="/register"
              className="px-3.5 py-2 rounded-full text-muted hover:text-primary transition-colors no-underline text-caption font-semibold"
            >
              Create your account
            </Link>
            <span className="px-3.5 py-2 rounded-full bg-accent-light text-accent text-caption font-semibold">
              Welcome back
            </span>
          </div>

          <h1 className="m-0 mb-2 text-display-l text-primary">
            Welcome back
          </h1>
          <p className="m-0 mb-7 text-body text-muted">
            Good to see you again!
          </p>

          <form onSubmit={handleSubmit}>
            <div className="flex flex-col gap-1.5 mb-4">
              <label className="uppercase text-caption font-semibold text-muted tracking-[0.06em]">
                Email
              </label>
              <input
                name="email"
                type="email"
                placeholder="marc@epitech.eu"
                value={email}
                onChange={e => { setEmail(e.target.value); setEmailError('') }}
                onBlur={e => setEmailError(validateEmail(e.target.value))}
                className={`text-body font-medium h-11 px-3.5 border rounded-lg bg-white text-primary outline-none w-full transition-all ${emailError ? 'border-red-400 focus:border-red-400 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.15)]' : 'border-border focus:border-accent focus:shadow-[0_0_0_3px_var(--accent-light)]'}`}
              />
              {emailError && <p className="text-caption text-red-500 m-0">{emailError}</p>}
            </div>

            <div className="flex flex-col gap-1.5 mb-4">
              <label className="uppercase text-caption font-semibold text-muted tracking-[0.06em]">
                Password
              </label>
              <div className="relative">
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setPasswordError('') }}
                  className={`text-body font-medium h-11 px-3.5 pr-11 border rounded-lg bg-white text-primary outline-none w-full transition-all ${passwordError ? 'border-red-400 focus:border-red-400 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.15)]' : 'border-border focus:border-accent focus:shadow-[0_0_0_3px_var(--accent-light)]'}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-primary transition-colors bg-transparent border-none cursor-pointer p-0"
                >
                  <EyeIcon open={showPassword} />
                </button>
              </div>
              {passwordError && <p className="text-caption text-red-500 m-0">{passwordError}</p>}
            </div>

            {apiError && <p className="text-caption text-red-500 m-0 text-center">{apiError}</p>}

            <button
              type="submit"
              disabled={loading}
              className="text-body-s font-semibold flex items-center justify-center gap-2 w-full h-10 border-none rounded-full bg-accent hover:bg-accent-hover text-white cursor-pointer mt-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in…' : 'Sign in →'}
            </button>
          </form>

          <p className="text-caption text-muted text-center mt-4 m-0">
            No account yet?{' '}
            <Link href="/register" className="text-accent no-underline hover:underline">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
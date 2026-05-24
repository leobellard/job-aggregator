'use client'

import Link from 'next/link'
import { useState } from 'react'
import { authApi } from '@/lib/api'

const avatars = [
  { initials: 'MS', bg: '#6366F1' },
  { initials: 'JD', bg: '#10B981' },
  { initials: 'AL', bg: '#F59E0B' },
  { initials: 'TK', bg: '#EF4444' },
  { initials: '+',  bg: '#0F172A' },
]

const STACKS = ['React', 'Vue', 'Angular', 'Node.js', 'Python', 'Go', 'Rust', 'Java', 'TypeScript', 'Next.js', 'Django', 'FastAPI']
const CONTRACT_TYPES = ['Full-time', 'Part-time', 'Freelance', 'Contract', 'Internship', 'Remote only']

function ProgressBars({ step }: { step: number }) {
  return (
    <div className="flex gap-2 mb-8">
      {[1, 2, 3].map(n => (
        <div
          key={n}
          className="h-1 flex-1 rounded-full transition-colors duration-300"
          style={{ background: n <= step ? '#6366F1' : '#E2E8F0' }}
        />
      ))}
    </div>
  )
}

type Errors = {
  firstname?: string
  lastname?: string
  email?: string
  password?: string
  confirmPassword?: string
  city?: string
}

function fieldClass(error?: string) {
  const base = 'text-body font-medium h-11 px-3.5 border rounded-lg bg-white text-primary outline-none w-full transition-all'
  return error
    ? `${base} border-red-400 focus:border-red-400 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.15)]`
    : `${base} border-border focus:border-accent focus:shadow-[0_0_0_3px_var(--accent-light)]`
}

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

export default function RegisterPage() {
  const [step, setStep] = useState(1)
  const [firstname, setFirstname] = useState('')
  const [lastname, setLastname] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [city, setCity] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedStacks, setSelectedStacks] = useState<string[]>([])
  const [selectedContracts, setSelectedContracts] = useState<string[]>([])

  function validateStep1() {
    const next: Errors = {}
    if (!firstname.trim()) next.firstname = 'First name is required'
    if (!lastname.trim()) next.lastname = 'Last name is required'
    if (!email.trim()) {
      next.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Enter a valid email address'
    }
    if (!password) {
      next.password = 'Password is required'
    } else if (password.length < 12) {
      next.password = 'Password must be at least 12 characters'
    } else if (!/[A-Z]/.test(password)) {
      next.password = 'Password must contain at least one uppercase letter'
    } else if (!/[0-9]/.test(password)) {
      next.password = 'Password must contain at least one digit'
    } else if (!/[@$!%*?&]/.test(password)) {
      next.password = 'Password must contain at least one special character (@$!%*?&)'
    }
    if (!confirmPassword) {
      next.confirmPassword = 'Please confirm your password'
    } else if (password !== confirmPassword) {
      next.confirmPassword = 'Passwords do not match'
    }
    if (!city.trim()) next.city = 'City is required'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleFinish() {
    setLoading(true)
    setApiError('')
    try {
      await authApi.register({ firstname, lastname, email, password, city })
      setStep(3)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Registration failed'
      if (msg.toLowerCase().includes('email already in use')) {
        setErrors(p => ({ ...p, email: 'This email is already in use' }))
        setStep(1)
      } else {
        setApiError(msg)
      }
    } finally {
      setLoading(false)
    }
  }

  function toggleStack(s: string) {
    setSelectedStacks(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])
  }

  function toggleContract(c: string) {
    setSelectedContracts(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c])
  }

  const stepLabels = ['Your contact info', 'Your tech preferences', 'Welcome aboard!']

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
              Join 1M+ developers
            </p>
          </div>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex items-center justify-center p-12 bg-background">
        <div className="w-full max-w-110">

          <div className="flex gap-1.5 mb-4">
            <span className="px-3.5 py-2 rounded-full bg-accent-light text-accent text-caption font-semibold">
              Create your account
            </span>
            <Link
              href="/login"
              className="px-3.5 py-2 rounded-full text-muted hover:text-primary transition-colors no-underline text-caption font-semibold"
            >
              Welcome back
            </Link>
          </div>

          <ProgressBars step={step} />

          {/* ── Step 1: Contact info ── */}
          {step === 1 && (
            <>
              <h1 className="m-0 mb-2 text-display-l text-primary">Create your account</h1>
              <p className="m-0 mb-7 text-body text-muted">Step 1 of 3 · {stepLabels[0]}</p>

              <form onSubmit={e => e.preventDefault()}>
                <div className="flex gap-3 mb-4">
                  <div className="flex flex-col gap-1.5 flex-1">
                    <label className="uppercase text-caption font-semibold text-muted tracking-[0.06em]">First name</label>
                    <input
                      name="firstname" type="text" placeholder="Marc"
                      value={firstname}
                      onChange={e => { setFirstname(e.target.value); setErrors(p => ({ ...p, firstname: undefined })) }}
                      className={fieldClass(errors.firstname)}
                    />
                    {errors.firstname && <p className="text-caption text-red-500 m-0">{errors.firstname}</p>}
                  </div>
                  <div className="flex flex-col gap-1.5 flex-1">
                    <label className="uppercase text-caption font-semibold text-muted tracking-[0.06em]">Last name</label>
                    <input
                      name="lastname" type="text" placeholder="Dupont"
                      value={lastname}
                      onChange={e => { setLastname(e.target.value); setErrors(p => ({ ...p, lastname: undefined })) }}
                      className={fieldClass(errors.lastname)}
                    />
                    {errors.lastname && <p className="text-caption text-red-500 m-0">{errors.lastname}</p>}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 mb-4">
                  <label className="uppercase text-caption font-semibold text-muted tracking-[0.06em]">Email</label>
                  <input
                    name="email" type="email" placeholder="marc@epitech.eu"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setErrors(p => ({ ...p, email: undefined })) }}
                    className={fieldClass(errors.email)}
                  />
                  {errors.email && <p className="text-caption text-red-500 m-0">{errors.email}</p>}
                </div>

                <div className="flex flex-col gap-1.5 mb-4">
                  <label className="uppercase text-caption font-semibold text-muted tracking-[0.06em]">Password</label>
                  <div className="relative">
                    <input
                      name="password" type={showPassword ? 'text' : 'password'} placeholder="••••••••"
                      value={password}
                      onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: undefined })) }}
                      className={fieldClass(errors.password) + ' pr-11'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-primary transition-colors bg-transparent border-none cursor-pointer p-0"
                    >
                      <EyeIcon open={showPassword} />
                    </button>
                  </div>
                  {errors.password && <p className="text-caption text-red-500 m-0">{errors.password}</p>}
                </div>

                <div className="flex flex-col gap-1.5 mb-4">
                  <label className="uppercase text-caption font-semibold text-muted tracking-[0.06em]">Confirm password</label>
                  <div className="relative">
                    <input
                      name="confirm_password" type={showConfirmPassword ? 'text' : 'password'} placeholder="••••••••"
                      value={confirmPassword}
                      onChange={e => { setConfirmPassword(e.target.value); setErrors(p => ({ ...p, confirmPassword: undefined })) }}
                      className={fieldClass(errors.confirmPassword) + ' pr-11'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-primary transition-colors bg-transparent border-none cursor-pointer p-0"
                    >
                      <EyeIcon open={showConfirmPassword} />
                    </button>
                  </div>
                  {errors.confirmPassword && <p className="text-caption text-red-500 m-0">{errors.confirmPassword}</p>}
                </div>

                <div className="flex flex-col gap-1.5 mb-4">
                  <label className="uppercase text-caption font-semibold text-muted tracking-[0.06em]">City</label>
                  <input
                    name="city" type="text" placeholder="Paris"
                    value={city}
                    onChange={e => { setCity(e.target.value); setErrors(p => ({ ...p, city: undefined })) }}
                    className={fieldClass(errors.city)}
                  />
                  {errors.city && <p className="text-caption text-red-500 m-0">{errors.city}</p>}
                </div>

                <button
                  type="button"
                  onClick={() => { if (validateStep1()) setStep(2) }}
                  className="text-body-s font-semibold flex items-center justify-center gap-2 w-full h-10 border-none rounded-full bg-accent hover:bg-accent-hover text-white cursor-pointer mt-2 transition-colors"
                >
                  Continue →
                </button>
              </form>

              <p className="text-caption text-muted text-center mt-4 m-0">
                Already have an account?{' '}
                <Link href="/login" className="text-accent no-underline hover:underline">Sign in</Link>
              </p>
            </>
          )}

          {/* ── Step 2: Tech preferences ── */}
          {step === 2 && (
            <>
              <h1 className="m-0 mb-2 text-display-l text-primary">Create your account</h1>
              <p className="m-0 mb-7 text-body text-muted">Step 2 of 3 · {stepLabels[1]}</p>

              <div className="flex flex-col gap-6">
                <div>
                  <label className="uppercase text-caption font-semibold text-muted tracking-[0.06em] block mb-3">
                    Preferred stack <span className="normal-case text-muted/60">(pick all that apply)</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {STACKS.map(s => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleStack(s)}
                        className="px-3.5 py-1.5 rounded-full text-caption font-semibold border transition-all cursor-pointer"
                        style={
                          selectedStacks.includes(s)
                            ? { background: '#6366F1', color: '#fff', borderColor: '#6366F1' }
                            : { background: 'transparent', color: 'var(--color-muted)', borderColor: 'var(--color-border)' }
                        }
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="uppercase text-caption font-semibold text-muted tracking-[0.06em] block mb-3">
                    Contract type <span className="normal-case text-muted/60">(pick all that apply)</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CONTRACT_TYPES.map(c => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => toggleContract(c)}
                        className="px-3.5 py-1.5 rounded-full text-caption font-semibold border transition-all cursor-pointer"
                        style={
                          selectedContracts.includes(c)
                            ? { background: '#6366F1', color: '#fff', borderColor: '#6366F1' }
                            : { background: 'transparent', color: 'var(--color-muted)', borderColor: 'var(--color-border)' }
                        }
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                {apiError && <p className="text-caption text-red-500 m-0 text-center">{apiError}</p>}

                <div className="flex gap-3 mt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-body-s font-semibold flex items-center justify-center gap-2 h-10 border border-border rounded-full bg-transparent text-primary cursor-pointer transition-colors hover:bg-gray-50"
                    style={{ flex: '0 0 70%' }}
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={handleFinish}
                    disabled={loading}
                    className="text-body-s font-semibold flex items-center justify-center gap-2 h-10 border-none rounded-full bg-accent hover:bg-accent-hover text-white cursor-pointer transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                    style={{ flex: '0 0 calc(30% - 0.75rem)' }}
                  >
                    {loading ? '…' : 'Finish'}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ── Step 3: Welcome aboard ── */}
          {step === 3 && (
            <div className="flex flex-col items-center text-center">
              {/* Visual */}
              <div
                className="flex items-center justify-center mb-6"
                style={{
                  width: 80, height: 80,
                  borderRadius: '50%',
                  background: '#DCFCE7',
                }}
              >
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>

              <h1 className="m-0 mb-2 text-display-l text-primary">
                Welcome, {firstname || 'there'} !
              </h1>
              <p className="m-0 mb-8 text-body text-muted">We found 12 offers matching your profile.</p>

              <Link
                href="/login"
                className="text-body-s font-semibold flex items-center justify-center gap-2 w-full h-10 border-none rounded-full bg-accent hover:bg-accent-hover text-white cursor-pointer transition-colors no-underline"
              >
                Sign in →
              </Link>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}

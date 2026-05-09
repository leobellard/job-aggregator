'use client'

import Link from 'next/link'

const avatars = [
  { initials: 'MS', bg: '#6366F1' },
  { initials: 'JD', bg: '#10B981' },
  { initials: 'AL', bg: '#F59E0B' },
  { initials: 'TK', bg: '#EF4444' },
  { initials: '+',  bg: '#0F172A' },
]

export default function RegisterPage() {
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
          <div className="flex items-center gap-2.5 text-display-s">
            <span
              className="inline-flex items-center justify-center text-white w-7 h-7 rounded-lg bg-accent text-sm font-bold"
              style={{ fontFamily: 'var(--font-display)' }}
            >D</span>
            devjobs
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

          <h1 className="m-0 mb-2 text-display-l text-primary">
            Create your account
          </h1>
          <p className="m-0 mb-7 text-body text-muted">
            Step 1 of 3 · Your contact info
          </p>

          <form onSubmit={e => e.preventDefault()}>
            <div className="flex gap-3 mb-4">
              <div className="flex flex-col gap-1.5 flex-1">
                <label className="uppercase text-caption font-semibold text-muted tracking-[0.06em]">
                  First name
                </label>
                <input
                  name="firstname"
                  type="text"
                  placeholder="Marc"
                  required
                  className="text-body font-medium h-11 px-3.5 border border-border rounded-lg bg-white text-primary outline-none w-full transition-all focus:border-accent focus:shadow-[0_0_0_3px_var(--accent-light)]"
                />
              </div>
              <div className="flex flex-col gap-1.5 flex-1">
                <label className="uppercase text-caption font-semibold text-muted tracking-[0.06em]">
                  Last name
                </label>
                <input
                  name="lastname"
                  type="text"
                  placeholder="Dupont"
                  required
                  className="text-body font-medium h-11 px-3.5 border border-border rounded-lg bg-white text-primary outline-none w-full transition-all focus:border-accent focus:shadow-[0_0_0_3px_var(--accent-light)]"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 mb-4">
              <label className="uppercase text-caption font-semibold text-muted tracking-[0.06em]">
                Email
              </label>
              <input
                name="email"
                type="email"
                placeholder="marc@epitech.eu"
                required
                className="text-body font-medium h-11 px-3.5 border border-border rounded-lg bg-white text-primary outline-none w-full transition-all focus:border-accent focus:shadow-[0_0_0_3px_var(--accent-light)]"
              />
            </div>

            <div className="flex flex-col gap-1.5 mb-4">
              <label className="uppercase text-caption font-semibold text-muted tracking-[0.06em]">
                Password
              </label>
              <input
                name="password"
                type="password"
                placeholder="••••••••"
                required
                className="text-body font-medium h-11 px-3.5 border border-border rounded-lg bg-white text-primary outline-none w-full transition-all focus:border-accent focus:shadow-[0_0_0_3px_var(--accent-light)]"
              />
            </div>

            <div className="flex flex-col gap-1.5 mb-4">
              <label className="uppercase text-caption font-semibold text-muted tracking-[0.06em]">
                Confirm password
              </label>
              <input
                name="confirm_password"
                type="password"
                placeholder="••••••••"
                required
                className="text-body font-medium h-11 px-3.5 border border-border rounded-lg bg-white text-primary outline-none w-full transition-all focus:border-accent focus:shadow-[0_0_0_3px_var(--accent-light)]"
              />
            </div>

            <button
              type="submit"
              className="text-body-s font-semibold flex items-center justify-center gap-2 w-full h-10 border-none rounded-full bg-accent hover:bg-accent-hover text-white cursor-pointer mt-2 transition-colors"
            >
              Create account →
            </button>
          </form>

          <p className="text-caption text-muted text-center mt-4 m-0">
            Already have an account?{' '}
            <Link href="/login" className="text-accent no-underline hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

'use client'

import Link from 'next/link'

const avatars = [
  { initials: 'MS', bg: '#6366F1' },
  { initials: 'JD', bg: '#10B981' },
  { initials: 'AL', bg: '#F59E0B' },
  { initials: 'TK', bg: '#EF4444' },
  { initials: '+',  bg: '#0F172A' },
]

export default function LoginPage() {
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

        <div className="relative z-10 flex flex-col h-full" style={{ minHeight: 500 }}>
          <div
            className="flex items-center gap-2.5"
            style={{ font: '800 22px/1 "Syne", ui-serif, Georgia, serif' }}
          >
            <span
              className="inline-flex items-center justify-center text-white"
              style={{
                width: 28, height: 28, borderRadius: 8,
                background: '#6366F1',
                font: '700 14px/1 "Syne", ui-serif, Georgia, serif',
              }}
            >D</span>
            devjobs
          </div>

          <div className="flex-1" />

          <p
            style={{
              font: '600 26px/1.3 "Syne", ui-serif, Georgia, serif',
              letterSpacing: '-0.01em',
              maxWidth: 380,
              margin: '0 0 22px',
            }}
          >
            &ldquo;The only board where salary is{' '}
            <span style={{ color: '#818CF8' }}>printed bigger</span>
            {' '}than the title.&rdquo;
          </p>

          <div className="flex items-center gap-2.5">
            <div className="flex">
              {avatars.map((a, i) => (
                <div
                  key={i}
                  className="flex items-center justify-center text-white shrink-0"
                  style={{
                    width: 32, height: 32,
                    borderRadius: '50%',
                    border: '2px solid #0F172A',
                    marginLeft: i === 0 ? 0 : -8,
                    background: a.bg,
                    font: '700 11px/1 "Syne", ui-serif, Georgia, serif',
                  }}
                >
                  {a.initials}
                </div>
              ))}
            </div>
            <p
              className="ml-3.5"
              style={{
                font: '500 13px/1.4 "DM Sans", ui-sans-serif, system-ui, sans-serif',
                color: 'rgba(255,255,255,0.8)',
                margin: 0,
              }}
            >
              Join 12,000+ developers
            </p>
          </div>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex items-center justify-center p-12 bg-[#F8FAFC]">
        <div className="w-full" style={{ maxWidth: 440 }}>

          <div className="flex gap-1.5 mb-4">
            <Link
              href="/register"
              className="px-3.5 py-2 rounded-full text-[#64748B] hover:text-[#0F172A] transition-colors no-underline"
              style={{ font: '600 12px/1 "DM Sans", ui-sans-serif, system-ui, sans-serif' }}
            >
              Register
            </Link>
            <span
              className="px-3.5 py-2 rounded-full bg-[#EEF2FF] text-[#6366F1]"
              style={{ font: '600 12px/1 "DM Sans", ui-sans-serif, system-ui, sans-serif' }}
            >
              Sign in
            </span>
          </div>

          <h1
            className="m-0 mb-2"
            style={{
              font: '700 30px/1.1 "Syne", ui-serif, Georgia, serif',
              letterSpacing: '-0.02em',
              color: '#0F172A',
            }}
          >
            Sign in
          </h1>
          <p
            className="m-0 mb-7"
            style={{
              font: '400 14px/1.5 "DM Sans", ui-sans-serif, system-ui, sans-serif',
              color: '#64748B',
            }}
          >
            Good to see you again!
          </p>

          <form onSubmit={e => e.preventDefault()}>
            <div className="flex flex-col gap-1.5 mb-4">
              <label
                className="uppercase"
                style={{
                  font: '600 12px/1 "DM Sans", ui-sans-serif, system-ui, sans-serif',
                  color: '#64748B',
                  letterSpacing: '0.06em',
                }}
              >
                Email
              </label>
              <input
                name="email"
                type="email"
                placeholder="marc@epitech.eu"
                required
                className="h-11 px-3.5 border border-[#E2E8F0] rounded-lg bg-white text-[#0F172A] outline-none w-full transition-all focus:border-[#6366F1] focus:shadow-[0_0_0_3px_#EEF2FF]"
                style={{ font: '500 14px/1 "DM Sans", ui-sans-serif, system-ui, sans-serif' }}
              />
            </div>

            <div className="flex flex-col gap-1.5 mb-4">
              <label
                className="uppercase"
                style={{
                  font: '600 12px/1 "DM Sans", ui-sans-serif, system-ui, sans-serif',
                  color: '#64748B',
                  letterSpacing: '0.06em',
                }}
              >
                Password
              </label>
              <input
                name="password"
                type="password"
                placeholder="••••••••"
                required
                className="h-11 px-3.5 border border-[#E2E8F0] rounded-lg bg-white text-[#0F172A] outline-none w-full transition-all focus:border-[#6366F1] focus:shadow-[0_0_0_3px_#EEF2FF]"
                style={{ font: '500 14px/1 "DM Sans", ui-sans-serif, system-ui, sans-serif' }}
              />
            </div>

            <button
              type="submit"
              className="flex items-center justify-center gap-2 w-full h-10 border-none rounded-full bg-[#6366F1] hover:bg-[#4F46E5] text-white cursor-pointer mt-2 transition-colors"
              style={{ font: '600 13px/1 "DM Sans", ui-sans-serif, system-ui, sans-serif' }}
            >
              Sign in →
            </button>
          </form>

          <p
            className="text-center mt-4 m-0"
            style={{
              font: '400 12px/1.5 "DM Sans", ui-sans-serif, system-ui, sans-serif',
              color: '#64748B',
            }}
          >
            No account yet?{' '}
            <Link href="/register" className="text-[#6366F1] no-underline hover:underline">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
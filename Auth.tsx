import React, { useState, useRef, useEffect } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
//  Auth.tsx  —  KIKI Health · Onboarding Flow
//
//  Integration into App.tsx:
//    1. Import at the top:
//         import Auth from './Auth';
//    2. Add a piece of state to track whether onboarding is done:
//         const [authed, setAuthed] = useState(false);
//         const [user,   setUser]   = useState<OnboardingData | null>(null);
//    3. Before the <header> render, short-circuit to Auth if not done:
//         if (!authed) return <Auth onFinish={(data) => { setUser(data); setAuthed(true); }} />;
//
//  The component handles its own styles via an injected <style> tag so it
//  works as a true drop-in without touching App.tsx's globalStyles.
// ─────────────────────────────────────────────────────────────────────────────

// ─── Public Types ─────────────────────────────────────────────────────────────
export interface OnboardingData {
  goal:     GoalId;
  name:     string;
  age:      string;
  email:    string;
  password: string;
}

// ─── Internal Types ───────────────────────────────────────────────────────────
type GoalId = 'lose_weight' | 'build_muscle' | 'stay_healthy' | 'improve_energy' | 'eat_better';
type Step   = 1 | 2 | 3;

interface Goal {
  id:      GoalId;
  label:   string;
  emoji:   string;
  desc:    string;
  color:   string;
  bg:      string;
  border:  string;
}

// ─── Goal Catalogue ──────────────────────────────────────────────────────────
const GOALS: Goal[] = [
  { id: 'lose_weight',    label: 'Lose Weight',     emoji: '🔥', desc: 'Shed fat & feel lighter',    color: '#F2994A', bg: '#fff7f0', border: '#fed7aa' },
  { id: 'build_muscle',   label: 'Build Muscle',    emoji: '💪', desc: 'Gain strength & lean mass',  color: '#BB87FC', bg: '#fdf4ff', border: '#e9d5ff' },
  { id: 'stay_healthy',   label: 'Stay Healthy',    emoji: '🥗', desc: 'Balance & long-term health', color: '#6FCF97', bg: '#f0faf4', border: '#b8e8cc' },
  { id: 'improve_energy', label: 'Improve Energy',  emoji: '⚡', desc: 'Boost vitality every day',   color: '#F2C94C', bg: '#fefce8', border: '#fde68a' },
  { id: 'eat_better',     label: 'Eat Better',      emoji: '🍎', desc: 'Build smarter eating habits', color: '#56CCF2', bg: '#f0faff', border: '#bae6fd' },
];

// ─── Styles ──────────────────────────────────────────────────────────────────
const authStyles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600;700;800&display=swap');

  .kiki-auth-root {
    font-family: 'DM Sans', sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .kiki-auth-root .auth-serif {
    font-family: 'DM Serif Display', Georgia, serif;
  }

  /* ── Progress bar fill ── */
  @keyframes authBarGrow {
    from { transform: scaleX(0); }
    to   { transform: scaleX(1); }
  }
  .kiki-auth-root .progress-bar-fill {
    transform-origin: left center;
    transition: width 0.5s cubic-bezier(0.22, 1, 0.36, 1);
  }

  /* ── Step wrapper ── */
  @keyframes authStepIn {
    from { opacity: 0; transform: translateX(28px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  @keyframes authStepOut {
    from { opacity: 1; transform: translateX(0); }
    to   { opacity: 0; transform: translateX(-28px); }
  }
  .kiki-auth-root .step-enter {
    animation: authStepIn 0.38s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  /* ── Goal cards ── */
  .kiki-auth-root .goal-card {
    transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
    cursor: pointer;
  }
  .kiki-auth-root .goal-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0,0,0,0.08);
  }
  .kiki-auth-root .goal-card:active {
    transform: translateY(0) scale(0.98);
  }

  /* ── Input focus ── */
  .kiki-auth-root .auth-input:focus {
    outline: none;
    border-color: #6FCF97 !important;
    box-shadow: 0 0 0 3px rgba(111,207,151,0.18);
  }

  /* ── Primary button ── */
  .kiki-auth-root .auth-btn {
    transition: transform 0.18s ease, box-shadow 0.18s ease, opacity 0.18s ease;
  }
  .kiki-auth-root .auth-btn:not(:disabled):hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 28px rgba(111,207,151,0.4);
  }
  .kiki-auth-root .auth-btn:not(:disabled):active {
    transform: translateY(0) scale(0.98);
  }

  /* ── Password strength bar ── */
  .kiki-auth-root .pw-bar {
    transition: width 0.4s cubic-bezier(0.22, 1, 0.36, 1),
                background 0.4s ease;
  }

  /* ── Stagger reveals ── */
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .kiki-auth-root .fade-up {
    animation: fadeUp 0.4s cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  .kiki-auth-root .fade-up:nth-child(1) { animation-delay: 0.04s; }
  .kiki-auth-root .fade-up:nth-child(2) { animation-delay: 0.10s; }
  .kiki-auth-root .fade-up:nth-child(3) { animation-delay: 0.16s; }
  .kiki-auth-root .fade-up:nth-child(4) { animation-delay: 0.22s; }
  .kiki-auth-root .fade-up:nth-child(5) { animation-delay: 0.28s; }

  /* ── Success burst ── */
  @keyframes successPop {
    0%   { transform: scale(0) rotate(-15deg); opacity: 0; }
    70%  { transform: scale(1.15) rotate(5deg); opacity: 1; }
    100% { transform: scale(1) rotate(0deg); opacity: 1; }
  }
  .kiki-auth-root .success-icon {
    animation: successPop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }

  /* ── Pulse dot ── */
  @keyframes authPulse {
    0%, 100% { transform: scale(1); opacity: 1; }
    50%       { transform: scale(1.5); opacity: 0.5; }
  }
  .kiki-auth-root .pulse { animation: authPulse 2s ease-in-out infinite; }

  /* ── Back button ── */
  .kiki-auth-root .back-btn {
    transition: transform 0.15s ease, opacity 0.15s ease;
  }
  .kiki-auth-root .back-btn:hover { transform: translateX(-3px); opacity: 0.75; }
`;

// ─── Helpers ─────────────────────────────────────────────────────────────────
function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  if (pw.length === 0) return { score: 0, label: '',          color: '#e5e7eb' };
  if (pw.length < 6)   return { score: 1, label: 'Too short', color: '#EF4444' };
  let score = 1;
  if (pw.length >= 8)           score++;
  if (/[A-Z]/.test(pw))         score++;
  if (/[0-9]/.test(pw))         score++;
  if (/[^A-Za-z0-9]/.test(pw))  score++;
  if (score <= 2) return { score, label: 'Weak',   color: '#F2994A' };
  if (score <= 3) return { score, label: 'Fair',   color: '#F2C94C' };
  if (score <= 4) return { score, label: 'Good',   color: '#6FCF97' };
  return             { score, label: 'Strong', color: '#27AE60' };
}

// ─── Sub-components ───────────────────────────────────────────────────────────

// Progress Bar
const ProgressBar: React.FC<{ step: Step }> = ({ step }) => {
  const pct = ((step - 1) / 2) * 100;   // 0% → 50% → 100%
  return (
    <div style={{ padding: '1.25rem 1.5rem 0' }}>
      {/* Track */}
      <div style={{ height: 5, borderRadius: 999, background: '#e5e7eb', overflow: 'hidden', marginBottom: '0.6rem' }}>
        <div
          className="progress-bar-fill"
          style={{
            height: '100%',
            borderRadius: 999,
            background: 'linear-gradient(90deg, #6FCF97, #27AE60)',
            width: `${pct}%`,
            boxShadow: pct > 0 ? '0 0 8px rgba(111,207,151,0.5)' : 'none',
          }}
        />
      </div>
      {/* Step labels */}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        {(['Your Goal', 'About You', 'Create Account'] as const).map((label, i) => {
          const s = (i + 1) as Step;
          const done    = step > s;
          const current = step === s;
          return (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {/* Dot */}
              <div style={{
                width: 6, height: 6, borderRadius: '50%',
                background: done || current ? '#6FCF97' : '#e5e7eb',
                transition: 'background 0.3s ease',
                boxShadow: current ? '0 0 0 3px rgba(111,207,151,0.25)' : 'none',
              }}/>
              <span style={{
                fontSize: 10,
                fontWeight: current ? 800 : 600,
                letterSpacing: '0.06em',
                color: current ? '#0f1923' : done ? '#6FCF97' : '#9ca3af',
                textTransform: 'uppercase',
                transition: 'color 0.3s ease',
              }}>
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ─── Step 1: Health Goal ─────────────────────────────────────────────────────
interface Step1Props {
  selected: GoalId | null;
  onSelect: (id: GoalId) => void;
  onNext:   () => void;
}
const Step1: React.FC<Step1Props> = ({ selected, onSelect, onNext }) => (
  <div className="step-enter" style={{ padding: '1.5rem' }}>
    {/* Header */}
    <div style={{ marginBottom: '1.5rem' }}>
      <p style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: '#9ca3af', textTransform: 'uppercase', marginBottom: 6 }}>
        Step 1 of 3
      </p>
      <h2 className="auth-serif" style={{ fontSize: 28, color: '#0f1923', lineHeight: 1.2, marginBottom: 6 }}>
        What's your<br/>
        <span style={{ color: '#6FCF97' }}>main health goal?</span>
      </h2>
      <p style={{ fontSize: 13, color: '#9ca3af', lineHeight: 1.5 }}>
        We'll personalise your KIKI experience around this.
      </p>
    </div>

    {/* Goal cards */}
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.5rem' }}>
      {GOALS.map((goal, i) => {
        const active = selected === goal.id;
        return (
          <div
            key={goal.id}
            className={`goal-card fade-up`}
            style={{
              '--i': i,
              display: 'flex',
              alignItems: 'center',
              gap: '0.875rem',
              padding: '0.875rem 1rem',
              borderRadius: '1.25rem',
              border: `1.5px solid ${active ? goal.color : goal.border}`,
              background: active ? goal.bg : 'white',
              boxShadow: active ? `0 4px 16px ${goal.color}28` : '0 1px 4px rgba(0,0,0,0.04)',
            } as React.CSSProperties}
            onClick={() => onSelect(goal.id)}
            role="button"
            aria-pressed={active}
          >
            {/* Emoji circle */}
            <div style={{
              width: 44, height: 44, borderRadius: '0.875rem', flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: goal.bg,
              border: `1.5px solid ${goal.border}`,
              fontSize: '1.35rem',
              transition: 'transform 0.2s ease',
              transform: active ? 'scale(1.08)' : 'scale(1)',
            }}>
              {goal.emoji}
            </div>
            {/* Text */}
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 14, fontWeight: 800, color: '#0f1923', lineHeight: 1 }}>{goal.label}</p>
              <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 3 }}>{goal.desc}</p>
            </div>
            {/* Check */}
            <div style={{
              width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
              border: `2px solid ${active ? goal.color : '#e5e7eb'}`,
              background: active ? goal.color : 'transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s ease',
            }}>
              {active && (
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                  <polyline points="2,6 5,9 10,3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </div>
          </div>
        );
      })}
    </div>

    {/* CTA */}
    <button
      className="auth-btn"
      onClick={onNext}
      disabled={!selected}
      style={{
        width: '100%',
        padding: '1rem',
        borderRadius: '1.5rem',
        border: 'none',
        fontFamily: 'inherit',
        fontSize: 15,
        fontWeight: 800,
        cursor: selected ? 'pointer' : 'not-allowed',
        background: selected
          ? 'linear-gradient(135deg, #6FCF97 0%, #27AE60 100%)'
          : '#e5e7eb',
        color: selected ? 'white' : '#9ca3af',
        transition: 'background 0.3s ease',
        letterSpacing: '0.02em',
      }}
    >
      Continue →
    </button>
  </div>
);

// ─── Step 2: Name + Age ──────────────────────────────────────────────────────
interface Step2Props {
  name:     string;
  age:      string;
  onName:   (v: string) => void;
  onAge:    (v: string) => void;
  onNext:   () => void;
  onBack:   () => void;
}
const Step2: React.FC<Step2Props> = ({ name, age, onName, onAge, onNext, onBack }) => {
  const firstRef = useRef<HTMLInputElement>(null);
  useEffect(() => { firstRef.current?.focus(); }, []);

  const canContinue = name.trim().length >= 2 && Number(age) >= 13 && Number(age) <= 110;

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.875rem 1.1rem',
    borderRadius: '1.25rem',
    border: '1.5px solid #e5e7eb',
    background: 'white',
    fontFamily: 'inherit',
    fontSize: 15,
    fontWeight: 600,
    color: '#0f1923',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
  };

  return (
    <div className="step-enter" style={{ padding: '1.5rem' }}>
      {/* Back */}
      <button className="back-btn" onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', fontFamily: 'inherit', cursor: 'pointer', marginBottom: '1.25rem', padding: 0 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
        <span style={{ fontSize: 12, fontWeight: 700, color: '#9ca3af', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Back</span>
      </button>

      {/* Header */}
      <div style={{ marginBottom: '1.75rem' }}>
        <p style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: '#9ca3af', textTransform: 'uppercase', marginBottom: 6 }}>
          Step 2 of 3
        </p>
        <h2 className="auth-serif" style={{ fontSize: 28, color: '#0f1923', lineHeight: 1.2, marginBottom: 6 }}>
          Tell us a little<br/>
          <span style={{ color: '#6FCF97' }}>about yourself.</span>
        </h2>
        <p style={{ fontSize: 13, color: '#9ca3af', lineHeight: 1.5 }}>
          This helps KIKI tailor your calorie and macro targets.
        </p>
      </div>

      {/* Fields */}
      <div className="fade-up" style={{ marginBottom: '1.1rem' }}>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
          Your first name
        </label>
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', fontSize: '1.1rem' }}>👤</span>
          <input
            ref={firstRef}
            type="text"
            className="auth-input"
            placeholder="e.g. Alex"
            value={name}
            onChange={e => onName(e.target.value)}
            style={{ ...inputStyle, paddingLeft: '2.6rem' }}
            autoComplete="given-name"
          />
        </div>
        {name.trim().length > 0 && name.trim().length < 2 && (
          <p style={{ fontSize: 11, color: '#EF4444', marginTop: '0.35rem', marginLeft: '0.25rem' }}>Name must be at least 2 characters</p>
        )}
      </div>

      <div className="fade-up" style={{ marginBottom: '2rem' }}>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
          Your age
        </label>
        <div style={{ position: 'relative', maxWidth: 160 }}>
          <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', fontSize: '1.1rem' }}>🎂</span>
          <input
            type="number"
            className="auth-input"
            placeholder="e.g. 28"
            value={age}
            onChange={e => onAge(e.target.value)}
            style={{ ...inputStyle, paddingLeft: '2.6rem' }}
            min="13"
            max="110"
            autoComplete="off"
          />
        </div>
        {age && (Number(age) < 13 || Number(age) > 110) && (
          <p style={{ fontSize: 11, color: '#EF4444', marginTop: '0.35rem', marginLeft: '0.25rem' }}>Please enter a valid age (13–110)</p>
        )}
      </div>

      {/* CTA */}
      <button
        className="auth-btn"
        onClick={onNext}
        disabled={!canContinue}
        style={{
          width: '100%',
          padding: '1rem',
          borderRadius: '1.5rem',
          border: 'none',
          fontFamily: 'inherit',
          fontSize: 15,
          fontWeight: 800,
          cursor: canContinue ? 'pointer' : 'not-allowed',
          background: canContinue
            ? 'linear-gradient(135deg, #6FCF97 0%, #27AE60 100%)'
            : '#e5e7eb',
          color: canContinue ? 'white' : '#9ca3af',
          transition: 'background 0.3s ease',
          letterSpacing: '0.02em',
        }}
      >
        Continue →
      </button>
    </div>
  );
};

// ─── Step 3: Create Account ──────────────────────────────────────────────────
interface Step3Props {
  name:     string;
  goal:     GoalId | null;
  email:    string;
  password: string;
  onEmail:  (v: string) => void;
  onPw:     (v: string) => void;
  onSubmit: () => void;
  onBack:   () => void;
}

const Step3: React.FC<Step3Props> = ({ name, goal, email, password, onEmail, onPw, onSubmit, onBack }) => {
  const [showPw,     setShowPw]     = useState(false);
  const [submitted,  setSubmitted]  = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  useEffect(() => { emailRef.current?.focus(); }, []);

  const goalObj    = GOALS.find(g => g.id === goal);
  const pwStrength = getPasswordStrength(password);
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const canSubmit  = emailValid && pwStrength.score >= 2;

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.875rem 1.1rem',
    borderRadius: '1.25rem',
    border: '1.5px solid #e5e7eb',
    background: 'white',
    fontFamily: 'inherit',
    fontSize: 15,
    fontWeight: 600,
    color: '#0f1923',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
  };

  const handleSubmit = () => {
    if (!canSubmit) return;
    setSubmitted(true);
    setTimeout(onSubmit, 1100); // let success animation play
  };

  // ── Success screen ────────────────────────────────────────────────────────
  if (submitted) {
    return (
      <div className="step-enter" style={{ padding: '2.5rem 1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', minHeight: 420, justifyContent: 'center' }}>
        <div className="success-icon" style={{ width: 88, height: 88, borderRadius: '50%', background: 'linear-gradient(135deg, #6FCF97, #27AE60)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', boxShadow: '0 12px 32px rgba(111,207,151,0.4)' }}>
          <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <h2 className="auth-serif" style={{ fontSize: 28, color: '#0f1923', lineHeight: 1.2, marginBottom: '0.6rem' }}>
          You're all set,<br/><span style={{ color: '#6FCF97' }}>{name}! 🎉</span>
        </h2>
        <p style={{ fontSize: 13, color: '#9ca3af', lineHeight: 1.6, maxWidth: 260 }}>
          Your KIKI account is ready. Let's start your journey towards your goal.
        </p>
        {goalObj && (
          <div style={{ marginTop: '1.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.1rem', borderRadius: '999px', background: goalObj.bg, border: `1.5px solid ${goalObj.border}` }}>
            <span style={{ fontSize: '1.1rem' }}>{goalObj.emoji}</span>
            <span style={{ fontSize: 12, fontWeight: 800, color: goalObj.color }}>{goalObj.label}</span>
          </div>
        )}
        {/* Animated loading dots */}
        <div style={{ marginTop: '2rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          {[0, 1, 2].map(i => (
            <div key={i} className="pulse" style={{ width: 7, height: 7, borderRadius: '50%', background: '#6FCF97', animationDelay: `${i * 0.2}s` }}/>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="step-enter" style={{ padding: '1.5rem' }}>
      {/* Back */}
      <button className="back-btn" onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', fontFamily: 'inherit', cursor: 'pointer', marginBottom: '1.25rem', padding: 0 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
        <span style={{ fontSize: 12, fontWeight: 700, color: '#9ca3af', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Back</span>
      </button>

      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <p style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.12em', color: '#9ca3af', textTransform: 'uppercase', marginBottom: 6 }}>
          Step 3 of 3
        </p>
        <h2 className="auth-serif" style={{ fontSize: 28, color: '#0f1923', lineHeight: 1.2, marginBottom: 6 }}>
          Almost there,<br/>
          <span style={{ color: '#6FCF97' }}>{name || 'friend'}!</span>
        </h2>
        <p style={{ fontSize: 13, color: '#9ca3af', lineHeight: 1.5 }}>
          Create your account to save progress and sync across devices.
        </p>
      </div>

      {/* Summary pill */}
      {goalObj && (
        <div className="fade-up" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0.875rem', borderRadius: '999px', background: goalObj.bg, border: `1.5px solid ${goalObj.border}`, marginBottom: '1.5rem' }}>
          <span style={{ fontSize: '1rem' }}>{goalObj.emoji}</span>
          <span style={{ fontSize: 11, fontWeight: 800, color: goalObj.color, letterSpacing: '0.04em' }}>
            Goal: {goalObj.label}
          </span>
        </div>
      )}

      {/* Email */}
      <div className="fade-up" style={{ marginBottom: '1.1rem' }}>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
          Email address
        </label>
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', fontSize: '1.05rem' }}>✉️</span>
          <input
            ref={emailRef}
            type="email"
            className="auth-input"
            placeholder="you@example.com"
            value={email}
            onChange={e => onEmail(e.target.value)}
            style={{ ...inputStyle, paddingLeft: '2.6rem' }}
            autoComplete="email"
          />
          {/* Valid checkmark */}
          {emailValid && (
            <div style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', width: 20, height: 20, borderRadius: '50%', background: '#6FCF97', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                <polyline points="2,6 5,9 10,3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          )}
        </div>
      </div>

      {/* Password */}
      <div className="fade-up" style={{ marginBottom: '1.25rem' }}>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
          Password
        </label>
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', fontSize: '1.05rem' }}>🔒</span>
          <input
            type={showPw ? 'text' : 'password'}
            className="auth-input"
            placeholder="At least 8 characters"
            value={password}
            onChange={e => onPw(e.target.value)}
            style={{ ...inputStyle, paddingLeft: '2.6rem', paddingRight: '3rem' }}
            autoComplete="new-password"
          />
          {/* Show / hide toggle */}
          <button
            type="button"
            onClick={() => setShowPw(p => !p)}
            style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: '#9ca3af' }}
            aria-label={showPw ? 'Hide password' : 'Show password'}
          >
            {showPw ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
              </svg>
            )}
          </button>
        </div>

        {/* Strength meter */}
        {password.length > 0 && (
          <div style={{ marginTop: '0.5rem' }}>
            <div style={{ height: 4, borderRadius: 999, background: '#f3f4f6', overflow: 'hidden' }}>
              <div
                className="pw-bar"
                style={{
                  height: '100%',
                  borderRadius: 999,
                  width: `${(pwStrength.score / 5) * 100}%`,
                  background: pwStrength.color,
                }}
              />
            </div>
            <p style={{ fontSize: 11, color: pwStrength.color, fontWeight: 700, marginTop: '0.3rem' }}>
              {pwStrength.label}
            </p>
          </div>
        )}
      </div>

      {/* Terms note */}
      <p className="fade-up" style={{ fontSize: 11, color: '#9ca3af', lineHeight: 1.6, textAlign: 'center', marginBottom: '1.25rem' }}>
        By creating an account you agree to KIKI's{' '}
        <span style={{ color: '#6FCF97', fontWeight: 700, cursor: 'pointer' }}>Terms of Service</span>
        {' '}and{' '}
        <span style={{ color: '#6FCF97', fontWeight: 700, cursor: 'pointer' }}>Privacy Policy</span>.
      </p>

      {/* Submit */}
      <button
        className="auth-btn"
        onClick={handleSubmit}
        disabled={!canSubmit}
        style={{
          width: '100%',
          padding: '1rem',
          borderRadius: '1.5rem',
          border: 'none',
          fontFamily: 'inherit',
          fontSize: 15,
          fontWeight: 800,
          cursor: canSubmit ? 'pointer' : 'not-allowed',
          background: canSubmit
            ? 'linear-gradient(135deg, #6FCF97 0%, #27AE60 100%)'
            : '#e5e7eb',
          color: canSubmit ? 'white' : '#9ca3af',
          transition: 'background 0.3s ease',
          letterSpacing: '0.02em',
        }}
      >
        🎉 Create My Account
      </button>
    </div>
  );
};

// ─── Root Component ───────────────────────────────────────────────────────────
interface AuthProps {
  /** Called when onboarding completes. Receives the collected user data. */
  onFinish: (data: OnboardingData) => void;
}

const Auth: React.FC<AuthProps> = ({ onFinish }) => {
  const [step,     setStep]     = useState<Step>(1);
  const [goal,     setGoal]     = useState<GoalId | null>(null);
  const [name,     setName]     = useState('');
  const [age,      setAge]      = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');

  const goNext = () => setStep(s => Math.min(s + 1, 3) as Step);
  const goBack = () => setStep(s => Math.max(s - 1, 1) as Step);

  const handleFinish = () => {
    if (!goal) return;
    onFinish({ goal, name: name.trim(), age, email, password });
  };

  return (
    <>
      <style>{authStyles}</style>

      {/* Full-screen wrapper */}
      <div
        className="kiki-auth-root"
        style={{
          minHeight: '100dvh',
          background: '#f5f7f6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
        }}
      >
        {/* Card */}
        <div style={{
          width: '100%',
          maxWidth: 420,
          background: 'white',
          borderRadius: '2rem',
          overflow: 'hidden',
          boxShadow: '0 24px 64px rgba(0,0,0,0.1), 0 4px 16px rgba(0,0,0,0.06)',
        }}>

          {/* ── Header brand strip ── */}
          <div style={{
            background: 'linear-gradient(135deg, #6FCF97 0%, #27AE60 100%)',
            padding: '1.25rem 1.5rem 1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span className="auth-serif" style={{ fontSize: 24, color: 'white', letterSpacing: '-0.02em' }}>KIKI</span>
              <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: '0.2em', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase' }}>HEALTH</span>
            </div>
            {/* Step counter bubble */}
            <div style={{
              padding: '0.3rem 0.75rem',
              borderRadius: '999px',
              background: 'rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}>
              <span className="pulse" style={{ width: 6, height: 6, borderRadius: '50%', background: 'white', display: 'inline-block' }}/>
              <span style={{ fontSize: 11, fontWeight: 800, color: 'white', letterSpacing: '0.06em' }}>
                {step} / 3
              </span>
            </div>
          </div>

          {/* ── Progress bar ── */}
          <ProgressBar step={step} />

          {/* ── Step content — keyed so step-enter animation re-fires ── */}
          <div key={step}>
            {step === 1 && (
              <Step1 selected={goal} onSelect={setGoal} onNext={goNext} />
            )}
            {step === 2 && (
              <Step2 name={name} age={age} onName={setName} onAge={setAge} onNext={goNext} onBack={goBack} />
            )}
            {step === 3 && (
              <Step3
                name={name} goal={goal}
                email={email} password={password}
                onEmail={setEmail} onPw={setPassword}
                onSubmit={handleFinish} onBack={goBack}
              />
            )}
          </div>

          {/* ── Footer ── */}
          <div style={{ padding: '0.75rem 1.5rem 1.25rem', textAlign: 'center' }}>
            <p style={{ fontSize: 12, color: '#9ca3af' }}>
              Already have an account?{' '}
              <span style={{ color: '#6FCF97', fontWeight: 800, cursor: 'pointer' }}>
                Sign in
              </span>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Auth;
export type { AuthProps };
import React, { useState } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
//  Profile.tsx  —  KIKI Health · User Profile Page
//
//  Integration into App.tsx:
//  ─────────────────────────────────────────────────────────────────────────
//  1. Import at the top:
//       import Profile from './Profile';
//       import { type OnboardingData } from './Auth';
//
//  2. Add 'profile' to the Page type and nav (optional — see note below):
//       type Page = 'home' | 'log' | 'explore' | 'experts' | 'store' | 'profile';
//
//  3. Add a case in renderPage():
//       case 'profile': return <Profile user={user} onLogout={() => { setAuthed(false); setUser(null); setPage('home'); }} />;
//
//  4. Wire the avatar in the header to open the profile page:
//       <div onClick={() => setPage('profile')} style={{ cursor: 'pointer' }} ...>A</div>
//
//  Note: Profile is designed to work as either a full page (in the nav) or as
//  a modal/sheet triggered from the header avatar — both patterns work fine.
// ─────────────────────────────────────────────────────────────────────────────

// ─── Types ────────────────────────────────────────────────────────────────────
// Mirrors the OnboardingData shape from Auth.tsx so the two files stay in sync.
// If you import OnboardingData from Auth.tsx you can remove this local copy.
type GoalId = 'lose_weight' | 'build_muscle' | 'stay_healthy' | 'improve_energy' | 'eat_better';

export interface ProfileUser {
  goal:     GoalId;
  name:     string;
  age:      string;
  email:    string;
  password: string;
}

export interface ProfileProps {
  /** User data collected during onboarding (or null for demo mode). */
  user:     ProfileUser | null;
  /** Called when the user taps "Logout". Reset authed state here. */
  onLogout: () => void;
  /** Optional: called when the back / close button is tapped. */
  onBack?:  () => void;
}

// ─── Goal Meta ───────────────────────────────────────────────────────────────
const GOAL_META: Record<GoalId, { label: string; emoji: string; color: string; bg: string; border: string }> = {
  lose_weight:    { label: 'Lose Weight',    emoji: '🔥', color: '#F2994A', bg: '#fff7f0', border: '#fed7aa' },
  build_muscle:   { label: 'Build Muscle',   emoji: '💪', color: '#BB87FC', bg: '#fdf4ff', border: '#e9d5ff' },
  stay_healthy:   { label: 'Stay Healthy',   emoji: '🥗', color: '#6FCF97', bg: '#f0faf4', border: '#b8e8cc' },
  improve_energy: { label: 'Improve Energy', emoji: '⚡', color: '#F2C94C', bg: '#fefce8', border: '#fde68a' },
  eat_better:     { label: 'Eat Better',     emoji: '🍎', color: '#56CCF2', bg: '#f0faff', border: '#bae6fd' },
};

// ─── Demo fallback values ─────────────────────────────────────────────────────
const DEMO_USER: ProfileUser = {
  goal: 'stay_healthy', name: 'Alex', age: '28',
  email: 'alex@kikihealth.app', password: '',
};

// ─── Scoped styles ────────────────────────────────────────────────────────────
const profileStyles = `
  .kiki-profile .lift {
    transition: transform 0.18s ease, box-shadow 0.18s ease;
  }
  .kiki-profile .lift:active {
    transform: scale(0.98);
  }

  /* Toggle track */
  .kiki-toggle-track {
    width: 46px; height: 26px;
    border-radius: 999px;
    position: relative;
    cursor: pointer;
    transition: background 0.25s ease;
    flex-shrink: 0;
    border: none;
    padding: 0;
  }
  /* Toggle thumb */
  .kiki-toggle-track::after {
    content: '';
    position: absolute;
    top: 3px; left: 3px;
    width: 20px; height: 20px;
    border-radius: 50%;
    background: white;
    box-shadow: 0 1px 4px rgba(0,0,0,0.18);
    transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .kiki-toggle-track[aria-checked="true"]::after {
    transform: translateX(20px);
  }

  /* Row hover */
  .kiki-setting-row {
    transition: background 0.15s ease;
    border-radius: 1rem;
    cursor: pointer;
  }
  .kiki-setting-row:hover { background: #f9fafb; }
  .kiki-setting-row:active { background: #f3f4f6; }

  /* Logout button */
  .kiki-logout-btn {
    transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.2s ease;
  }
  .kiki-logout-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(239,68,68,0.2);
  }
  .kiki-logout-btn:active { transform: scale(0.98); }

  /* Avatar ring pulse */
  @keyframes avatarRing {
    0%, 100% { box-shadow: 0 0 0 0 rgba(111,207,151,0.4); }
    50%       { box-shadow: 0 0 0 6px rgba(111,207,151,0); }
  }
  .kiki-avatar { animation: avatarRing 3s ease-in-out infinite; }

  /* Page enter */
  @keyframes profileIn {
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .kiki-profile { animation: profileIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) both; }

  /* Stagger children */
  .kiki-profile .stagger-child {
    opacity: 0;
    animation: profileIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  .kiki-profile .stagger-child:nth-child(1) { animation-delay: 0.04s; }
  .kiki-profile .stagger-child:nth-child(2) { animation-delay: 0.10s; }
  .kiki-profile .stagger-child:nth-child(3) { animation-delay: 0.16s; }
  .kiki-profile .stagger-child:nth-child(4) { animation-delay: 0.22s; }
  .kiki-profile .stagger-child:nth-child(5) { animation-delay: 0.28s; }
  .kiki-profile .stagger-child:nth-child(6) { animation-delay: 0.34s; }
  .kiki-profile .stagger-child:nth-child(7) { animation-delay: 0.40s; }

  /* Logout confirm shake */
  @keyframes confirmShake {
    0%, 100% { transform: translateX(0); }
    20%       { transform: translateX(-4px); }
    40%       { transform: translateX(4px); }
    60%       { transform: translateX(-3px); }
    80%       { transform: translateX(3px); }
  }
  .confirm-shake { animation: confirmShake 0.4s ease; }
`;

// ─── KikiToggle ───────────────────────────────────────────────────────────────
const KikiToggle: React.FC<{ on: boolean; onChange: (v: boolean) => void; label: string }> = ({ on, onChange, label }) => (
  <button
    role="switch"
    aria-checked={on}
    aria-label={label}
    className="kiki-toggle-track"
    onClick={() => onChange(!on)}
    style={{ background: on ? 'linear-gradient(135deg, #6FCF97, #27AE60)' : '#e5e7eb' }}
  />
);

// ─── StatPill ─────────────────────────────────────────────────────────────────
const StatPill: React.FC<{
  label: string;
  value: string;
  unit:  string;
  color: string;
  bg:    string;
  emoji: string;
}> = ({ label, value, unit, color, bg, emoji }) => (
  <div style={{
    flex: 1, background: bg, borderRadius: '1.25rem',
    padding: '0.875rem 0.75rem',
    border: '1.5px solid rgba(0,0,0,0.04)',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
  }}>
    <span style={{ fontSize: '1.1rem', lineHeight: 1 }}>{emoji}</span>
    <p style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.1em', color, textTransform: 'uppercase', marginTop: 2 }}>{label}</p>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 2 }}>
      <span style={{ fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 22, color: '#0f1923', lineHeight: 1 }}>{value}</span>
      <span style={{ fontSize: 11, fontWeight: 600, color: '#9ca3af' }}>{unit}</span>
    </div>
  </div>
);

// ─── SettingRow ───────────────────────────────────────────────────────────────
interface SettingRowProps {
  icon:       string;
  iconColor:  string;
  iconBg:     string;
  label:      string;
  sublabel?:  string;
  toggle?:    { on: boolean; onChange: (v: boolean) => void };
  chevron?:   boolean;
  danger?:    boolean;
  onClick?:   () => void;
  testId?:    string;
}

const SettingRow: React.FC<SettingRowProps> = ({
  icon, iconColor, iconBg, label, sublabel, toggle, chevron, danger, onClick, testId,
}) => (
  <div
    className="kiki-setting-row"
    style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '0.65rem 0.5rem', cursor: onClick || toggle ? 'pointer' : 'default' }}
    onClick={toggle ? () => toggle.onChange(!toggle.on) : onClick}
    data-testid={testId}
    role={toggle ? 'switch' : onClick ? 'button' : undefined}
    aria-checked={toggle ? toggle.on : undefined}
  >
    {/* Icon circle */}
    <div style={{
      width: 40, height: 40, borderRadius: '0.875rem', flexShrink: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: iconBg, fontSize: '1.1rem',
    }}>
      {icon}
    </div>

    {/* Labels */}
    <div style={{ flex: 1, minWidth: 0 }}>
      <p style={{ fontSize: 14, fontWeight: 700, color: danger ? '#EF4444' : '#0f1923', lineHeight: 1.2 }}>{label}</p>
      {sublabel && <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>{sublabel}</p>}
    </div>

    {/* Right control */}
    {toggle && (
      <div onClick={e => { e.stopPropagation(); toggle.onChange(!toggle.on); }}>
        <KikiToggle on={toggle.on} onChange={toggle.onChange} label={label} />
      </div>
    )}
    {chevron && !toggle && (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round">
        <polyline points="9 18 15 12 9 6"/>
      </svg>
    )}
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const Profile: React.FC<ProfileProps> = ({ user: userProp, onLogout, onBack }) => {
  const user    = userProp ?? DEMO_USER;
  const goal    = GOAL_META[user.goal] ?? GOAL_META.stay_healthy;

  // ── Settings state ──────────────────────────────────────────────────────────
  const [darkMode,       setDarkMode]       = useState(false);
  const [notifications,  setNotifications]  = useState(true);
  const [dataSync,       setDataSync]       = useState(true);
  const [weeklyReport,   setWeeklyReport]   = useState(false);

  // ── Logout confirmation ─────────────────────────────────────────────────────
  const [logoutConfirm,  setLogoutConfirm]  = useState(false);
  const [shaking,        setShaking]        = useState(false);

  // Derived BMI from onboarding data (weight not collected, so we show demo)
  const bmiDemo    = '22.9';
  const weightDemo = '74';
  const streakDemo = '12';

  const initials = user.name
    ? user.name.trim().split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : 'AJ';

  const handleLogoutTap = () => {
    if (!logoutConfirm) {
      setLogoutConfirm(true);
      // Auto-cancel confirm after 4s
      setTimeout(() => setLogoutConfirm(false), 4000);
    } else {
      onLogout();
    }
  };

  return (
    <>
      <style>{profileStyles}</style>

      <div
        className="kiki-profile"
        style={{ fontFamily: "'DM Sans', sans-serif", WebkitFontSmoothing: 'antialiased' }}
      >
        {/* ── Page header ──────────────────────────────────────────────────── */}
        <div className="stagger-child" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 30, color: '#0f1923', lineHeight: 1 }}>Profile</h2>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', color: '#9ca3af', textTransform: 'uppercase', marginTop: 2 }}>
              Your account & settings
            </p>
          </div>
          {/* Back / close button (optional) */}
          {onBack && (
            <button
              onClick={onBack}
              data-testid="button-back"
              style={{
                width: 40, height: 40, borderRadius: '50%',
                background: 'white', border: '1.5px solid #e5e7eb',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
              }}
              aria-label="Go back"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.2" strokeLinecap="round">
                <polyline points="15 18 9 12 15 6"/>
              </svg>
            </button>
          )}
        </div>

        {/* ── Profile card ─────────────────────────────────────────────────── */}
        <div
          className="stagger-child"
          style={{
            background: 'linear-gradient(135deg, #6FCF97 0%, #27AE60 100%)',
            borderRadius: '1.75rem',
            padding: '1.5rem',
            marginBottom: '1rem',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 8px 28px rgba(111,207,151,0.35)',
          }}
        >
          {/* Decorative circles */}
          <div style={{ position: 'absolute', top: -28, right: -28, width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }}/>
          <div style={{ position: 'absolute', bottom: -16, right: 40, width: 64, height: 64, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }}/>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', position: 'relative' }}>
            {/* Avatar */}
            <div
              className="kiki-avatar"
              style={{
                width: 68, height: 68, borderRadius: '50%', flexShrink: 0,
                background: 'rgba(255,255,255,0.25)',
                border: '3px solid rgba(255,255,255,0.6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <span style={{ fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 24, color: 'white', lineHeight: 1 }}>{initials}</span>
            </div>

            {/* Name + email */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <p data-testid="text-user-name" style={{ fontSize: 20, fontWeight: 800, color: 'white', lineHeight: 1.1, fontFamily: "'DM Serif Display', Georgia, serif" }}>
                {user.name || 'Alex'}
              </p>
              <p data-testid="text-user-email" style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 3, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.email || 'alex@kikihealth.app'}
              </p>

              {/* Goal badge */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                marginTop: 8, padding: '0.3rem 0.7rem',
                borderRadius: '999px', background: 'rgba(255,255,255,0.22)',
                backdropFilter: 'blur(4px)',
              }}>
                <span style={{ fontSize: '0.85rem' }}>{goal.emoji}</span>
                <span style={{ fontSize: 10, fontWeight: 800, color: 'white', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                  {goal.label}
                </span>
              </div>
            </div>

            {/* Edit button */}
            <button
              className="lift"
              data-testid="button-edit-profile"
              style={{
                flexShrink: 0, padding: '0.45rem 0.9rem',
                borderRadius: '999px', border: '1.5px solid rgba(255,255,255,0.5)',
                background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(4px)',
                color: 'white', fontSize: 11, fontWeight: 800, cursor: 'pointer',
                fontFamily: 'inherit', letterSpacing: '0.04em',
              }}
            >
              Edit
            </button>
          </div>
        </div>

        {/* ── Stats row ────────────────────────────────────────────────────── */}
        <div className="stagger-child" style={{ display: 'flex', gap: '0.6rem', marginBottom: '1rem' }}>
          <StatPill label="Weight"  value={weightDemo} unit="kg"   color="var(--kiki-amber, #F2994A)" bg="#fff7f0" emoji="⚖️" />
          <StatPill label="BMI"     value={bmiDemo}    unit=""      color="var(--kiki-green, #6FCF97)" bg="#f0faf4" emoji="📊" />
          <StatPill label="Streak"  value={streakDemo} unit="days"  color="var(--kiki-plum, #BB87FC)"  bg="#fdf4ff" emoji="🔥" />
        </div>

        {/* ── Preferences section ──────────────────────────────────────────── */}
        <div className="stagger-child" style={{ marginBottom: '1rem' }}>
          <p style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '0.6rem' }}>
            Preferences
          </p>
          <div style={{ background: 'white', borderRadius: '1.5rem', padding: '0.5rem 0.75rem', border: '1.5px solid rgba(0,0,0,0.04)', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <SettingRow
              icon="🌙" iconColor="#BB87FC" iconBg="#fdf4ff"
              label="Dark Mode"
              sublabel="Switch to dark theme"
              toggle={{ on: darkMode, onChange: setDarkMode }}
              testId="switch-dark-mode"
            />
            <div style={{ height: 1, background: '#f3f4f6', margin: '0.1rem 0' }}/>
            <SettingRow
              icon="🔔" iconColor="#56CCF2" iconBg="#f0faff"
              label="Push Notifications"
              sublabel="Reminders & progress alerts"
              toggle={{ on: notifications, onChange: setNotifications }}
              testId="switch-notifications"
            />
            <div style={{ height: 1, background: '#f3f4f6', margin: '0.1rem 0' }}/>
            <SettingRow
              icon="☁️" iconColor="#6FCF97" iconBg="#f0faf4"
              label="iCloud Sync"
              sublabel="Sync data across devices"
              toggle={{ on: dataSync, onChange: setDataSync }}
            />
            <div style={{ height: 1, background: '#f3f4f6', margin: '0.1rem 0' }}/>
            <SettingRow
              icon="📬" iconColor="#F2994A" iconBg="#fff7f0"
              label="Weekly Report"
              sublabel="Email summary every Monday"
              toggle={{ on: weeklyReport, onChange: setWeeklyReport }}
            />
          </div>
        </div>

        {/* ── Account section ──────────────────────────────────────────────── */}
        <div className="stagger-child" style={{ marginBottom: '1rem' }}>
          <p style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '0.6rem' }}>
            Account
          </p>
          <div style={{ background: 'white', borderRadius: '1.5rem', padding: '0.5rem 0.75rem', border: '1.5px solid rgba(0,0,0,0.04)', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <SettingRow icon="👤" iconColor="#6FCF97" iconBg="#f0faf4"  label="Edit Profile"      sublabel="Name, photo & personal info"  chevron onClick={() => {}} testId="button-edit-profile" />
            <div style={{ height: 1, background: '#f3f4f6', margin: '0.1rem 0' }}/>
            <SettingRow icon="🎯" iconColor="#F2994A" iconBg="#fff7f0"  label="Change Goal"       sublabel={`Currently: ${goal.label}`}    chevron onClick={() => {}} />
            <div style={{ height: 1, background: '#f3f4f6', margin: '0.1rem 0' }}/>
            <SettingRow icon="🔒" iconColor="#BB87FC" iconBg="#fdf4ff"  label="Change Password"   sublabel="Update your password"         chevron onClick={() => {}} />
          </div>
        </div>

        {/* ── Support section ──────────────────────────────────────────────── */}
        <div className="stagger-child" style={{ marginBottom: '1.5rem' }}>
          <p style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '0.6rem' }}>
            Support
          </p>
          <div style={{ background: 'white', borderRadius: '1.5rem', padding: '0.5rem 0.75rem', border: '1.5px solid rgba(0,0,0,0.04)', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <SettingRow icon="🛡️" iconColor="#56CCF2" iconBg="#f0faff"  label="Privacy Policy"     sublabel="How we handle your data"      chevron onClick={() => {}} testId="link-privacy" />
            <div style={{ height: 1, background: '#f3f4f6', margin: '0.1rem 0' }}/>
            <SettingRow icon="📄" iconColor="#F2C94C" iconBg="#fefce8"  label="Terms of Service"   sublabel="Usage terms & conditions"     chevron onClick={() => {}} testId="link-terms" />
            <div style={{ height: 1, background: '#f3f4f6', margin: '0.1rem 0' }}/>
            <SettingRow icon="💬" iconColor="#6FCF97" iconBg="#f0faf4"  label="Help & Feedback"    sublabel="Get support or share ideas"   chevron onClick={() => {}} />
          </div>
        </div>

        {/* ── App version ──────────────────────────────────────────────────── */}
        <div className="stagger-child" style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
          <p style={{ fontSize: 11, color: '#9ca3af', fontWeight: 600 }}>KIKI Health · Version 1.0.0</p>
        </div>

        {/* ── Logout button ────────────────────────────────────────────────── */}
        <div className="stagger-child" style={{ marginBottom: '0.5rem' }}>
          <button
            className={`kiki-logout-btn ${shaking ? 'confirm-shake' : ''}`}
            onClick={handleLogoutTap}
            onAnimationEnd={() => setShaking(false)}
            data-testid="button-logout"
            style={{
              width: '100%',
              padding: '0.95rem',
              borderRadius: '1.5rem',
              border: logoutConfirm ? '2px solid #EF4444' : '2px solid #fee2e2',
              background: logoutConfirm ? '#EF4444' : 'white',
              color: logoutConfirm ? 'white' : '#EF4444',
              fontFamily: 'inherit',
              fontSize: 14,
              fontWeight: 800,
              cursor: 'pointer',
              letterSpacing: '0.02em',
              transition: 'all 0.25s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
            }}
          >
            {/* Icon */}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            {logoutConfirm ? 'Tap again to confirm logout' : 'Log Out'}
          </button>
          {/* Cancel hint */}
          {logoutConfirm && (
            <p style={{ textAlign: 'center', fontSize: 11, color: '#9ca3af', marginTop: '0.5rem', fontWeight: 600 }}>
              Tap elsewhere or wait to cancel
            </p>
          )}
        </div>
      </div>
    </>
  );
};

export default Profile;
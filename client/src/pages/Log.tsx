import { useState, useRef, useEffect } from "react";

// ─── Styles injected once ─────────────────────────────────────────────────────
const LOG_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@400;500;600;700;800&display=swap');

  .log-root { font-family: 'DM Sans', sans-serif; }
  .log-serif { font-family: 'DM Serif Display', Georgia, serif; }

  @keyframes logPageIn {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .log-enter { animation: logPageIn 0.4s cubic-bezier(0.22,1,0.36,1) both; }
  .log-stagger > * { opacity: 0; animation: logPageIn 0.4s cubic-bezier(0.22,1,0.36,1) both; }
  .log-stagger > *:nth-child(1) { animation-delay: 0.04s; }
  .log-stagger > *:nth-child(2) { animation-delay: 0.10s; }
  .log-stagger > *:nth-child(3) { animation-delay: 0.16s; }
  .log-stagger > *:nth-child(4) { animation-delay: 0.22s; }
  .log-stagger > *:nth-child(5) { animation-delay: 0.28s; }

  @keyframes logBarFill {
    from { width: 0; }
  }
  .log-bar { animation: logBarFill 1.1s cubic-bezier(0.22,1,0.36,1) both; animation-delay: 0.3s; }

  @keyframes logResultIn {
    from { opacity: 0; transform: translateY(10px) scale(0.98); }
    to   { opacity: 1; transform: translateY(0)   scale(1);    }
  }
  .log-result-reveal { animation: logResultIn 0.4s cubic-bezier(0.22,1,0.36,1) both; }

  @keyframes logTimelineSlide {
    from { opacity: 0; transform: translateX(-10px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  .log-timeline-item { animation: logTimelineSlide 0.35s cubic-bezier(0.22,1,0.36,1) both; }
  .log-timeline-item:nth-child(1) { animation-delay: 0.05s; }
  .log-timeline-item:nth-child(2) { animation-delay: 0.12s; }
  .log-timeline-item:nth-child(3) { animation-delay: 0.19s; }
  .log-timeline-item:nth-child(4) { animation-delay: 0.26s; }
  .log-timeline-item:nth-child(5) { animation-delay: 0.33s; }
  .log-timeline-item:nth-child(6) { animation-delay: 0.40s; }

  .log-lift { transition: transform 0.2s ease, box-shadow 0.2s ease; cursor: pointer; }
  .log-lift:hover  { transform: translateY(-2px); box-shadow: 0 10px 28px rgba(0,0,0,0.09); }
  .log-lift:active { transform: translateY(0); }

  .log-input:focus {
    outline: none;
    border-color: #6FCF97 !important;
    box-shadow: 0 0 0 3px rgba(111,207,151,0.18);
  }

  .log-select {
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 14px center;
    padding-right: 36px !important;
  }
  .log-select:focus {
    outline: none;
    border-color: #6FCF97 !important;
    box-shadow: 0 0 0 3px rgba(111,207,151,0.18);
  }

  @keyframes pulseGreen {
    0%,100% { opacity:1; transform:scale(1); }
    50%      { opacity:0.5; transform:scale(1.5); }
  }
  .log-pulse { animation: pulseGreen 2s ease-in-out infinite; }
`;

// ─── Types ────────────────────────────────────────────────────────────────────
type Gender   = "male" | "female";
type Activity = "sedentary" | "light" | "moderate" | "active" | "very_active";

interface CalcResult {
  bmi: number;
  bmiLabel: string;
  bmiColor: string;
  bmr: number;
  tdee: number;
  idealMin: number;
  idealMax: number;
}

// ─── BMI / BMR helpers ────────────────────────────────────────────────────────
const ACTIVITY_MULT: Record<Activity, number> = {
  sedentary:  1.2,
  light:      1.375,
  moderate:   1.55,
  active:     1.725,
  very_active:1.9,
};

function bmiLabel(bmi: number): [string, string] {
  if (bmi < 18.5) return ["Underweight", "#56CCF2"];
  if (bmi < 25)   return ["Healthy",     "#6FCF97"];
  if (bmi < 30)   return ["Overweight",  "#F2994A"];
  return              ["Obese",          "#EF4444"];
}

function calculate(w: number, h: number, age: number, gender: Gender, activity: Activity): CalcResult {
  const bmi = w / ((h / 100) ** 2);
  const [bmiLbl, bmiColor] = bmiLabel(bmi);
  // Mifflin-St Jeor
  const bmr  = gender === "male"
    ? 10 * w + 6.25 * h - 5 * age + 5
    : 10 * w + 6.25 * h - 5 * age - 161;
  const tdee = bmr * ACTIVITY_MULT[activity];
  // Devine ideal weight ±10%
  const base = gender === "male"
    ? 50   + 2.3 * ((h - 152.4) / 2.54)
    : 45.5 + 2.3 * ((h - 152.4) / 2.54);
  return { bmi, bmiLabel: bmiLbl, bmiColor, bmr, tdee, idealMin: base * 0.9, idealMax: base * 1.1 };
}

// ─── Timeline data ────────────────────────────────────────────────────────────
const TIMELINE = [
  { time: "07:00", period: "AM", label: "Woke up",      sub: "8h 14m sleep",                       kcal: null, dot: "#BB87FC", bg: "#f9f0ff", emoji: "🌙" },
  { time: "07:30", period: "AM", label: "Morning Water", sub: "500 ml · 2 glasses",                 kcal: null, dot: "#56CCF2", bg: "#f0faff", emoji: "💧" },
  { time: "08:00", period: "AM", label: "Breakfast",     sub: "Greek Yogurt · Berries · Granola",    kcal: 420,  dot: "#FBBF24", bg: "#fef3c7", emoji: "🍳" },
  { time: "10:00", period: "AM", label: "30 min Walk",   sub: "~180 kcal burned · 3,200 steps",      kcal: -180, dot: "#6FCF97", bg: "#f0faf4", emoji: "🚶" },
  { time: "10:45", period: "AM", label: "Snack",         sub: "Banana + Almonds (20g)",               kcal: 210,  dot: "#F2994A", bg: "#fff7f0", emoji: "🍌" },
  { time: "01:00", period: "PM", label: "Lunch",         sub: "Grilled Chicken Salad · Olive Oil",   kcal: 540,  dot: "#56CCF2", bg: "#eff6ff", emoji: "🥗" },
];

const DAILY_GOAL = 2500;
const CONSUMED   = 1170;

// ─── Sub-components ───────────────────────────────────────────────────────────
const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <p style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", color: "#9ca3af" }}
     className="uppercase mb-3">{children}</p>
);

// Daily Summary Card ──────────────────────────────────────────────────────────
function DailySummaryCard() {
  const pct = Math.min((CONSUMED / DAILY_GOAL) * 100, 100);
  const left = DAILY_GOAL - CONSUMED;

  return (
    <div className="log-lift rounded-3xl overflow-hidden shadow-sm"
         style={{ background: "white", border: "1.5px solid rgba(0,0,0,0.04)" }}>
      {/* Green gradient header */}
      <div className="px-5 pt-5 pb-4"
           style={{ background: "linear-gradient(135deg,#f0faf4 0%,#e6f7ed 100%)" }}>
        <div className="flex justify-between items-start mb-4">
          <div>
            <p style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", color: "#9ca3af" }} className="uppercase">Today's Progress</p>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="log-serif" style={{ fontSize: 36, color: "#0f1923", lineHeight: 1 }}>
                {CONSUMED.toLocaleString()}
              </span>
              <span style={{ fontSize: 13, fontWeight: 600, color: "#9ca3af" }}>/ {DAILY_GOAL.toLocaleString()} kcal</span>
            </div>
          </div>
          {/* Donut-style mini ring */}
          <div className="relative" style={{ width: 56, height: 56 }}>
            <svg width="56" height="56" viewBox="0 0 56 56" className="-rotate-90">
              <circle cx="28" cy="28" r="22" fill="none" stroke="#e5e7eb" strokeWidth="6"/>
              <circle cx="28" cy="28" r="22" fill="none"
                stroke="#6FCF97" strokeWidth="6" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 22}
                strokeDashoffset={2 * Math.PI * 22 * (1 - pct / 100)}
                style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.22,1,0.36,1)" }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span style={{ fontSize: 11, fontWeight: 800, color: "#6FCF97" }}>{Math.round(pct)}%</span>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-2.5 rounded-full overflow-hidden" style={{ background: "#ddf0e6" }}>
          <div className="log-bar h-full rounded-full"
               style={{ width: `${pct}%`, background: "linear-gradient(90deg,#6FCF97,#27AE60)" }}/>
        </div>
        <p style={{ fontSize: 11, color: "#6FCF97", fontWeight: 700, marginTop: 6 }}>
          {left.toLocaleString()} kcal remaining today
        </p>
      </div>

      {/* Stat strip */}
      <div className="grid grid-cols-4 divide-x" style={{ borderTop: "1px solid #f3f4f6" }}>
        {[
          { label: "Protein", val: "45g",  color: "#6FCF97" },
          { label: "Carbs",   val: "120g", color: "#56CCF2" },
          { label: "Fat",     val: "32g",  color: "#F2994A" },
          { label: "Fiber",   val: "8g",   color: "#BB87FC" },
        ].map(s => (
          <div key={s.label} className="py-3 text-center">
            <p style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.08em", color: "#9ca3af" }} className="uppercase">{s.label}</p>
            <p style={{ fontSize: 14, fontWeight: 800, color: s.color, marginTop: 2 }}>{s.val}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Bio Calculator ──────────────────────────────────────────────────────────────
function BioCalculator() {
  const [weight,   setWeight]   = useState("");
  const [height,   setHeight]   = useState("");
  const [age,      setAge]      = useState("");
  const [gender,   setGender]   = useState<Gender>("male");
  const [activity, setActivity] = useState<Activity>("moderate");
  const [result,   setResult]   = useState<CalcResult | null>(null);
  const [key,      setKey]      = useState(0);

  const ready = weight && height && age &&
    +weight > 0 && +height > 0 && +age > 0;

  const handleCalc = () => {
    if (!ready) return;
    setResult(calculate(+weight, +height, +age, gender, activity));
    setKey(k => k + 1);
  };

  const fieldStyle: React.CSSProperties = {
    background: "#f8faf9", border: "1.5px solid #e5e7eb",
    borderRadius: 14, fontSize: 14, fontWeight: 600,
    color: "#0f1923", padding: "11px 14px", width: "100%",
    fontFamily: "inherit", transition: "border-color 0.2s, box-shadow 0.2s",
  };

  return (
    <div className="rounded-3xl overflow-hidden shadow-sm"
         style={{ background: "white", border: "1.5px solid rgba(0,0,0,0.04)" }}>

      {/* Header */}
      <div className="px-5 pt-5 pb-4 flex items-center gap-3"
           style={{ borderBottom: "1px solid #f3f4f6" }}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center"
             style={{ background: "#f0faf4" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6FCF97" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="2" width="16" height="20" rx="2"/>
            <line x1="8" y1="6" x2="16" y2="6"/>
            <line x1="8" y1="10" x2="10" y2="10"/><line x1="14" y1="10" x2="16" y2="10"/>
            <line x1="8" y1="14" x2="10" y2="14"/><line x1="14" y1="14" x2="16" y2="14"/>
            <line x1="8" y1="18" x2="16" y2="18"/>
          </svg>
        </div>
        <div>
          <p style={{ fontWeight: 800, color: "#0f1923", fontSize: 15 }}>Bio Calculator</p>
          <p style={{ fontSize: 11, color: "#9ca3af" }}>BMI · BMR · Daily Calorie Target</p>
        </div>
      </div>

      <div className="px-5 py-5 space-y-4">
        {/* Gender toggle */}
        <div>
          <p style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.1em", color: "#9ca3af", marginBottom: 8 }} className="uppercase">Gender</p>
          <div className="flex rounded-2xl overflow-hidden p-1 gap-1" style={{ background: "#f3f4f6" }}>
            {(["male","female"] as Gender[]).map(g => (
              <button key={g} onClick={() => setGender(g)} className="flex-1 py-2.5 rounded-xl"
                style={{
                  fontSize: 12, fontWeight: 800, border: "none", fontFamily: "inherit", cursor: "pointer",
                  background: gender === g ? "white" : "transparent",
                  color: gender === g ? "#6FCF97" : "#9ca3af",
                  boxShadow: gender === g ? "0 2px 8px rgba(0,0,0,0.06)" : "none",
                  transition: "all 0.2s ease",
                }}>
                {g === "male" ? "♂  Male" : "♀  Female"}
              </button>
            ))}
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Weight (kg)", val: weight, set: setWeight, ph: "70" },
            { label: "Height (cm)", val: height, set: setHeight, ph: "175" },
            { label: "Age (yrs)",   val: age,    set: setAge,    ph: "28" },
          ].map(f => (
            <div key={f.label}>
              <p style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.08em", color: "#9ca3af", marginBottom: 6 }} className="uppercase">{f.label}</p>
              <input type="number" min="0" placeholder={f.ph}
                value={f.val} onChange={e => f.set(e.target.value)}
                className="log-input" style={fieldStyle}/>
            </div>
          ))}
        </div>

        {/* Activity select */}
        <div>
          <p style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.08em", color: "#9ca3af", marginBottom: 6 }} className="uppercase">Activity Level</p>
          <select className="log-select log-input" value={activity}
            onChange={e => setActivity(e.target.value as Activity)}
            style={{ ...fieldStyle, cursor: "pointer" }}>
            <option value="sedentary">🪑  Sedentary — desk job, no exercise</option>
            <option value="light">🚶  Light — 1–3 days/week</option>
            <option value="moderate">🏃  Moderate — 3–5 days/week</option>
            <option value="active">💪  Active — 6–7 days/week</option>
            <option value="very_active">🔥  Very Active — 2× daily or hard labor</option>
          </select>
        </div>

        {/* CTA button */}
        <button onClick={handleCalc} disabled={!ready} className="log-lift w-full py-3.5 rounded-2xl"
          style={{
            fontFamily: "inherit", fontSize: 14, fontWeight: 800, border: "none",
            background: ready ? "linear-gradient(135deg,#6FCF97,#27AE60)" : "#e5e7eb",
            color: ready ? "white" : "#9ca3af",
            cursor: ready ? "pointer" : "not-allowed",
            transition: "background 0.3s ease",
          }}>
          Calculate My Stats
        </button>

        {/* Results */}
        {result && (
          <div key={key} className="log-result-reveal rounded-2xl overflow-hidden"
               style={{ border: "1.5px solid rgba(0,0,0,0.06)" }}>

            {/* BMI hero row */}
            <div className="px-5 py-4 flex items-center justify-between"
                 style={{ background: `${result.bmiColor}14` }}>
              <div>
                <p style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.1em", color: "#9ca3af" }} className="uppercase">BMI</p>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="log-serif" style={{ fontSize: 34, color: result.bmiColor, lineHeight: 1 }}>
                    {result.bmi.toFixed(1)}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 800, color: result.bmiColor, letterSpacing: "0.06em" }}
                        className="uppercase">{result.bmiLabel}</span>
                </div>
                <p style={{ fontSize: 11, color: "#9ca3af", marginTop: 3 }}>
                  Ideal: {result.idealMin.toFixed(1)}–{result.idealMax.toFixed(1)} kg
                </p>
              </div>
              {/* Mini gauge bar */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{ width: 14, height: 64, borderRadius: 99, background: "#f3f4f6", position: "relative", overflow: "hidden" }}>
                  <div style={{
                    position: "absolute", bottom: 0, width: "100%",
                    height: `${Math.min((result.bmi / 40) * 100, 100)}%`,
                    background: result.bmiColor,
                    borderRadius: 99,
                    transition: "height 0.8s cubic-bezier(0.22,1,0.36,1)",
                  }}/>
                </div>
                <span style={{ fontSize: 9, fontWeight: 800, color: "#9ca3af", letterSpacing: "0.06em" }}>BMI</span>
              </div>
            </div>

            {/* 3-column stats */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", borderTop: "1px solid rgba(0,0,0,0.05)", background: "white" }}>
              {[
                { l: "BMR",       v: Math.round(result.bmr),        note: "At rest"       },
                { l: "TDEE",      v: Math.round(result.tdee),       note: "With activity" },
                { l: "Cut Target",v: Math.round(result.tdee - 300), note: "−0.3 kg/week"  },
              ].map((s, i) => (
                <div key={s.l} className="text-center py-4"
                     style={{ borderRight: i < 2 ? "1px solid #f3f4f6" : "none" }}>
                  <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", color: "#9ca3af" }} className="uppercase">{s.l}</p>
                  <p className="log-serif" style={{ fontSize: 19, color: "#0f1923", lineHeight: 1.1, marginTop: 2 }}>
                    {s.v.toLocaleString()}
                  </p>
                  <p style={{ fontSize: 10, color: "#9ca3af" }}>kcal/day</p>
                  <p style={{ fontSize: 9, fontWeight: 700, color: "#6FCF97", marginTop: 2 }}>{s.note}</p>
                </div>
              ))}
            </div>

            {/* Tip */}
            <div className="px-4 py-3 flex gap-2"
                 style={{ background: "#f0faf4", borderTop: "1px solid rgba(111,207,151,0.2)" }}>
              <span style={{ fontSize: 14 }}>💡</span>
              <p style={{ fontSize: 12, color: "#2d6a4f", lineHeight: 1.5 }}>
                <strong>Tip:</strong> Your maintenance is <strong>{Math.round(result.tdee).toLocaleString()} kcal</strong>. A 300–500 kcal daily deficit leads to steady, sustainable fat loss.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Daily Timeline ──────────────────────────────────────────────────────────────
function DailyTimeline() {
  return (
    <div className="rounded-3xl overflow-hidden shadow-sm"
         style={{ background: "white", border: "1.5px solid rgba(0,0,0,0.04)" }}>
      {/* Header */}
      <div className="px-5 py-4 flex justify-between items-center"
           style={{ borderBottom: "1px solid #f3f4f6" }}>
        <div>
          <p style={{ fontWeight: 800, color: "#0f1923", fontSize: 15 }}>Today's Timeline</p>
          <p style={{ fontSize: 11, color: "#9ca3af" }}>Tuesday, Feb 24 · {TIMELINE.length} entries</p>
        </div>
        <button className="log-lift flex items-center gap-1.5 px-3 py-1.5 rounded-xl"
                style={{ background: "#f0faf4", border: "1px solid #b8e8cc" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6FCF97" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          <span style={{ fontSize: 11, fontWeight: 800, color: "#6FCF97" }}>Add</span>
        </button>
      </div>

      {/* Entries */}
      <div className="px-5 pt-4 pb-2">
        {TIMELINE.map((entry, i) => {
          const isLast = i === TIMELINE.length - 1;
          const isNeg  = entry.kcal !== null && entry.kcal < 0;
          return (
            <div key={i} className="log-timeline-item flex gap-3">
              {/* Left: time column */}
              <div style={{ width: 52, flexShrink: 0, textAlign: "right" }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", paddingTop: 6, lineHeight: 1.2 }}>
                  {entry.time}<br/>
                  <span style={{ fontSize: 9, letterSpacing: "0.04em" }}>{entry.period}</span>
                </p>
              </div>

              {/* Center: icon + connector */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 32 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 10,
                  background: entry.bg, display: "flex", alignItems: "center",
                  justifyContent: "center", fontSize: 15, flexShrink: 0,
                  border: `1.5px solid ${entry.dot}22`,
                }}>
                  {entry.emoji}
                </div>
                {!isLast && (
                  <div style={{ width: 2, flex: 1, marginTop: 4, marginBottom: 4, minHeight: 16,
                                background: `linear-gradient(to bottom, ${entry.dot}40, transparent)`,
                                borderRadius: 99 }}/>
                )}
              </div>

              {/* Right: content */}
              <div style={{ flex: 1, paddingBottom: isLast ? 16 : 8, paddingTop: 4 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <p style={{ fontWeight: 700, color: "#0f1923", fontSize: 13, lineHeight: 1.3 }}>{entry.label}</p>
                    <p style={{ fontSize: 11, color: "#9ca3af", marginTop: 2, lineHeight: 1.4 }}>{entry.sub}</p>
                  </div>
                  {entry.kcal !== null && (
                    <div style={{
                      display: "flex", alignItems: "center", gap: 4,
                      background: isNeg ? "#f0faf4" : "#fff7f0",
                      border: `1px solid ${isNeg ? "#b8e8cc" : "#fde8cc"}`,
                      borderRadius: 20, padding: "3px 8px", marginLeft: 8, flexShrink: 0,
                    }}>
                      <div style={{ width: 6, height: 6, borderRadius: 99, background: entry.dot }}/>
                      <span style={{ fontSize: 11, fontWeight: 800, color: isNeg ? "#27AE60" : "#F2994A" }}>
                        {isNeg ? `−${Math.abs(entry.kcal)}` : `+${entry.kcal}`} kcal
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add entry CTA */}
      <div className="px-5 pb-5">
        <button className="log-lift w-full py-4 rounded-2xl flex items-center justify-center gap-2"
                style={{ border: "2px dashed #d1fae5", background: "transparent", color: "#6FCF97", fontFamily: "inherit", cursor: "pointer" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          <span style={{ fontSize: 13, fontWeight: 800 }}>Log another entry</span>
        </button>
      </div>
    </div>
  );
}

// ─── Main Log Component ───────────────────────────────────────────────────────
export default function Log() {
  // Inject styles once on mount
  const stylesRef = useRef(false);
  useEffect(() => {
    if (stylesRef.current) return;
    stylesRef.current = true;
    const tag = document.createElement("style");
    tag.textContent = LOG_STYLES;
    document.head.appendChild(tag);
  }, []);

  return (
    <div className="log-root" style={{ background: "#f5f7f6", minHeight: "100vh", paddingBottom: 96 }}>
      <div className="px-5 pt-5 log-enter">
        <div className="log-stagger space-y-6">

          {/* ── Page title ── */}
          <div>
            <p style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.12em", color: "#9ca3af" }} className="uppercase">Tuesday, Feb 24</p>
            <h1 className="log-serif" style={{ fontSize: 32, color: "#0f1923", lineHeight: 1.15, marginTop: 2 }}>
              Daily Log
            </h1>
            <div className="flex items-center gap-2 mt-2"
                 style={{ display: "inline-flex", background: "#f0faf4", border: "1px solid #b8e8cc",
                          borderRadius: 99, padding: "5px 12px" }}>
              <span className="log-pulse" style={{ width: 7, height: 7, borderRadius: 99, background: "#6FCF97", display: "inline-block" }}/>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#6FCF97" }}>On track · 1,170 / 2,500 kcal</span>
            </div>
          </div>

          {/* ── Section 1: Daily Summary Card ── */}
          <div>
            <SectionTitle>Daily Summary</SectionTitle>
            <DailySummaryCard />
          </div>

          {/* ── Section 2: Bio Calculator ── */}
          <div>
            <SectionTitle>Bio Calculator</SectionTitle>
            <BioCalculator />
          </div>

          {/* ── Section 3: Daily Timeline ── */}
          <div>
            <SectionTitle>Today's Timeline</SectionTitle>
            <DailyTimeline />
          </div>

        </div>
      </div>
    </div>
  );
}
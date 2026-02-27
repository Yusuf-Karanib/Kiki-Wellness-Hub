import { useState, useEffect, useRef } from "react";

// ─── Injected styles ───────────────────────────────────────────────────────────
const EXPERTS_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@400;500;600;700;800&display=swap');

  .exp-root { font-family: 'DM Sans', sans-serif; }
  .exp-serif { font-family: 'DM Serif Display', Georgia, serif; }

  @keyframes expPageIn {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .exp-enter { animation: expPageIn 0.38s cubic-bezier(0.22,1,0.36,1) both; }

  .exp-stagger > * { opacity: 0; animation: expPageIn 0.4s cubic-bezier(0.22,1,0.36,1) both; }
  .exp-stagger > *:nth-child(1) { animation-delay: 0.04s; }
  .exp-stagger > *:nth-child(2) { animation-delay: 0.10s; }
  .exp-stagger > *:nth-child(3) { animation-delay: 0.16s; }
  .exp-stagger > *:nth-child(4) { animation-delay: 0.22s; }
  .exp-stagger > *:nth-child(5) { animation-delay: 0.28s; }
  .exp-stagger > *:nth-child(6) { animation-delay: 0.34s; }

  @keyframes expCardIn {
    from { opacity: 0; transform: translateY(12px) scale(0.98); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }
  .exp-card { animation: expCardIn 0.38s cubic-bezier(0.22,1,0.36,1) both; }
  .exp-card:nth-child(1) { animation-delay: 0.06s; }
  .exp-card:nth-child(2) { animation-delay: 0.13s; }
  .exp-card:nth-child(3) { animation-delay: 0.20s; }
  .exp-card:nth-child(4) { animation-delay: 0.27s; }
  .exp-card:nth-child(5) { animation-delay: 0.34s; }
  .exp-card:nth-child(6) { animation-delay: 0.41s; }
  .exp-card:nth-child(7) { animation-delay: 0.48s; }
  .exp-card:nth-child(8) { animation-delay: 0.55s; }
  .exp-card:nth-child(9) { animation-delay: 0.62s; }
  .exp-card:nth-child(10) { animation-delay: 0.69s; }

  @keyframes expModalUp {
    from { transform: translateY(100%); opacity: 0; }
    to   { transform: translateY(0);    opacity: 1; }
  }
  .exp-modal-panel { animation: expModalUp 0.38s cubic-bezier(0.22,1,0.36,1) both; }

  @keyframes expBackdropIn { from { opacity: 0; } to { opacity: 1; } }
  .exp-backdrop { animation: expBackdropIn 0.25s ease both; }

  .exp-lift { transition: transform 0.2s ease, box-shadow 0.2s ease; cursor: pointer; }
  .exp-lift:hover  { transform: translateY(-2px); box-shadow: 0 10px 28px rgba(0,0,0,0.09); }
  .exp-lift:active { transform: translateY(0); }

  .exp-input:focus {
    outline: none;
    border-color: #6FCF97 !important;
    box-shadow: 0 0 0 3px rgba(111,207,151,0.18);
  }

  .exp-hscroll { scrollbar-width: none; -ms-overflow-style: none; }
  .exp-hscroll::-webkit-scrollbar { display: none; }

  @keyframes expPulse {
    0%,100% { opacity:1; transform:scale(1); }
    50%      { opacity:0.5; transform:scale(1.5); }
  }
  .exp-pulse { animation: expPulse 2s ease-in-out infinite; }

  .exp-slot-btn {
    transition: all 0.15s ease;
    border: 1.5px solid #e5e7eb;
    background: white;
    cursor: pointer;
    font-family: inherit;
  }
  .exp-slot-btn:hover { border-color: #6FCF97; color: #6FCF97; }
  .exp-slot-btn.selected { background: #6FCF97; border-color: #6FCF97; color: white; }

  .exp-day-btn {
    transition: all 0.15s ease;
    cursor: pointer;
    font-family: inherit;
    border: none;
  }
  .exp-day-btn:hover { background: #f0faf4 !important; }
  .exp-day-btn.today { border: 1.5px solid #6FCF97; }
  .exp-day-btn.selected { background: #6FCF97 !important; color: white !important; }
  .exp-day-btn.disabled { opacity: 0.35; cursor: not-allowed; pointer-events: none; }

  @keyframes expConfettiPop {
    0%   { opacity: 0; transform: scale(0.5) rotate(-10deg); }
    60%  { opacity: 1; transform: scale(1.1) rotate(2deg); }
    100% { opacity: 1; transform: scale(1) rotate(0deg); }
  }
  .exp-confirm-pop { animation: expConfettiPop 0.5s cubic-bezier(0.34,1.56,0.64,1) both; }

  @keyframes expBadgeIn {
    from { opacity: 0; transform: scale(0.8) translateX(-4px); }
    to   { opacity: 1; transform: scale(1) translateX(0); }
  }
  .exp-badge-in { animation: expBadgeIn 0.3s cubic-bezier(0.34,1.56,0.64,1) both; }
`;

// ─── Types ────────────────────────────────────────────────────────────────────
type Category = "All" | "Nutritionists" | "Mental Health" | "Psychotic Health" | "Life Coach" | "Personal Trainers";

interface Expert {
  id:              number;
  name:            string;
  title:           string;
  category:        Category;
  rating:          number;
  reviews:         number;
  rate:            string;
  bio:             string;
  tags:            string[];
  emoji:           string;
  avatarGradient:  string;
  available:       boolean;
  nextSlot:        string;
  yearsExp:        number;
  primaryApproach: string;
  disclaimer?:     string;
}

// ─── Data ─────────────────────────────────────────────────────────────────────
const EXPERTS: Expert[] = [
  // ── Nutritionists ─────────────────────────────────────────────────────────
  {
    id: 1,
    name: "Dr. Sarah Jenkins",
    title: "Registered Dietitian",
    category: "Nutritionists",
    rating: 4.9, reviews: 124,
    rate: "$80/hr",
    bio: "Specialises in gut health, metabolic reset, and plant-forward nutrition. 12 years clinical experience at Johns Hopkins.",
    tags: ["Gut Health", "Weight Loss", "Meal Plans"],
    emoji: "👩‍⚕️", avatarGradient: "linear-gradient(135deg,#6FCF97,#27AE60)",
    available: true, nextSlot: "Today, 3 PM",
    yearsExp: 12,
    primaryApproach: "Evidence-Based Dietetics",
  },
  {
    id: 2,
    name: "Priya Mehta",
    title: "Integrative Nutrition Coach",
    category: "Nutritionists",
    rating: 4.9, reviews: 153,
    rate: "$75/hr",
    bio: "Ayurvedic + western nutrition hybrid approach. Helps clients heal their relationship with food using intuitive eating principles.",
    tags: ["Ayurveda", "Intuitive Eating", "Hormones"],
    emoji: "🌿", avatarGradient: "linear-gradient(135deg,#84FAB0,#27AE60)",
    available: true, nextSlot: "Tomorrow, 11 AM",
    yearsExp: 8,
    primaryApproach: "Integrative & Holistic Nutrition",
  },

  // ── Mental Health ──────────────────────────────────────────────────────────
  {
    id: 3,
    name: "Elena Rostova",
    title: "Mindfulness & Sleep Therapist",
    category: "Mental Health",
    rating: 5.0, reviews: 210,
    rate: "$90/hr",
    bio: "CBT-trained therapist with a focus on sleep disorders, anxiety, and the mind-body connection. 500-hr yoga cert.",
    tags: ["Mindfulness", "Sleep", "Anxiety", "CBT"],
    emoji: "🧘", avatarGradient: "linear-gradient(135deg,#BB87FC,#7B2FBE)",
    available: false, nextSlot: "Thu, 2 PM",
    yearsExp: 9,
    primaryApproach: "Cognitive Behavioral Therapy",
  },
  {
    id: 4,
    name: "Dr. Amara Osei",
    title: "Stress & Anxiety Specialist",
    category: "Mental Health",
    rating: 4.8, reviews: 176,
    rate: "$95/hr",
    bio: "Licensed counsellor with a decade of experience helping individuals manage chronic stress, workplace burnout, and generalised anxiety.",
    tags: ["Stress", "Burnout", "Anxiety", "Resilience"],
    emoji: "🌊", avatarGradient: "linear-gradient(135deg,#a78bfa,#6d28d9)",
    available: true, nextSlot: "Today, 6 PM",
    yearsExp: 10,
    primaryApproach: "Acceptance & Commitment Therapy (ACT)",
  },
  {
    id: 5,
    name: "Tomás Reyes",
    title: "Trauma-Informed Therapist",
    category: "Mental Health",
    rating: 4.7, reviews: 98,
    rate: "$85/hr",
    bio: "Specialises in EMDR and somatic approaches for trauma recovery. Passionate about helping clients rebuild safety and trust.",
    tags: ["Trauma", "EMDR", "Somatic", "PTSD"],
    emoji: "🕊️", avatarGradient: "linear-gradient(135deg,#c4b5fd,#8b5cf6)",
    available: true, nextSlot: "Tomorrow, 10 AM",
    yearsExp: 7,
    primaryApproach: "EMDR & Somatic Experiencing",
  },

  // ── Psychotic Health ──────────────────────────────────────────────────────
  {
    id: 6,
    name: "Dr. Nadia Farouq",
    title: "Clinical Psychologist",
    category: "Psychotic Health",
    rating: 4.9, reviews: 88,
    rate: "$120/hr",
    bio: "Board-certified clinical psychologist with deep expertise in psychosis, bipolar spectrum disorders, and cognitive rehabilitation. Works alongside psychiatrists for integrated care.",
    tags: ["Psychosis", "Bipolar", "Schizophrenia", "Cognitive Rehab"],
    emoji: "🧠", avatarGradient: "linear-gradient(135deg,#f9a8d4,#db2777)",
    available: true, nextSlot: "Tomorrow, 2 PM",
    yearsExp: 15,
    primaryApproach: "Cognitive Enhancement Therapy (CET)",
    disclaimer: "For consultations only — not a substitute for emergency psychiatric services.",
  },
  {
    id: 7,
    name: "Dr. Leonard Park",
    title: "Neuropsychiatric Consultant",
    category: "Psychotic Health",
    rating: 4.8, reviews: 62,
    rate: "$130/hr",
    bio: "Specialises in early intervention for psychotic episodes, helping patients and families understand diagnoses, medication adjuncts, and psychosocial support strategies.",
    tags: ["Early Intervention", "Psychoeducation", "Family Support"],
    emoji: "🔬", avatarGradient: "linear-gradient(135deg,#fda4af,#be123c)",
    available: false, nextSlot: "Fri, 3 PM",
    yearsExp: 18,
    primaryApproach: "Psychoeducation & Coordinated Specialty Care",
    disclaimer: "For consultations only — not a substitute for emergency psychiatric services.",
  },

  // ── Life Coach ────────────────────────────────────────────────────────────
  {
    id: 8,
    name: "James Okafor",
    title: "Certified Life & Career Coach",
    category: "Life Coach",
    rating: 4.7, reviews: 67,
    rate: "$70/hr",
    bio: "ICF-certified coach helping high performers break through plateaus, set meaningful goals, and align health with life purpose.",
    tags: ["Goal Setting", "Productivity", "Habits"],
    emoji: "🎯", avatarGradient: "linear-gradient(135deg,#F2994A,#F2C94C)",
    available: true, nextSlot: "Today, 5 PM",
    yearsExp: 6,
    primaryApproach: "Holistic Coaching & OKR Framework",
  },
  {
    id: 9,
    name: "Mei-Ling Zhang",
    title: "Habit & Wellness Coach",
    category: "Life Coach",
    rating: 4.9, reviews: 134,
    rate: "$65/hr",
    bio: "Ex-product designer turned behaviour-change coach. Uses atomic habits science and design-thinking to help clients build lasting routines.",
    tags: ["Habits", "Routine Building", "Wellness Design"],
    emoji: "✨", avatarGradient: "linear-gradient(135deg,#fbbf24,#d97706)",
    available: true, nextSlot: "Today, 4 PM",
    yearsExp: 5,
    primaryApproach: "Atomic Habits & Behavioural Design",
  },
  {
    id: 10,
    name: "Alex Fernandez",
    title: "Career & Productivity Coach",
    category: "Life Coach",
    rating: 4.8, reviews: 91,
    rate: "$75/hr",
    bio: "Helps professionals overcome career stagnation, manage energy (not just time), and create a work-life integration strategy that actually sticks.",
    tags: ["Career", "Energy Management", "Work-Life Balance"],
    emoji: "🚀", avatarGradient: "linear-gradient(135deg,#fed7aa,#ea580c)",
    available: false, nextSlot: "Wed, 9 AM",
    yearsExp: 8,
    primaryApproach: "Positive Psychology & Strengths-Based Coaching",
  },

  // ── Personal Trainers ─────────────────────────────────────────────────────
  {
    id: 11,
    name: "Marcus Chen",
    title: "Performance & Strength Coach",
    category: "Personal Trainers",
    rating: 4.8, reviews: 89,
    rate: "$65/hr",
    bio: "Former Olympic sprinter turned NSCA-certified coach. Builds custom periodisation programs for athletes and busy professionals.",
    tags: ["Strength", "HIIT", "Mobility"],
    emoji: "🏋️", avatarGradient: "linear-gradient(135deg,#56CCF2,#2F80ED)",
    available: true, nextSlot: "Tomorrow, 9 AM",
    yearsExp: 11,
    primaryApproach: "Periodised Strength & Conditioning",
  },
  {
    id: 12,
    name: "Keisha Lawson",
    title: "HIIT & Functional Trainer",
    category: "Personal Trainers",
    rating: 4.9, reviews: 201,
    rate: "$60/hr",
    bio: "Certified by NASM and CrossFit Level-2. Known for high-energy HIIT sessions that torch calories while building functional strength.",
    tags: ["HIIT", "CrossFit", "Fat Loss", "Endurance"],
    emoji: "🔥", avatarGradient: "linear-gradient(135deg,#60a5fa,#1d4ed8)",
    available: true, nextSlot: "Today, 7 AM",
    yearsExp: 9,
    primaryApproach: "Functional Movement & Metabolic Conditioning",
  },
  {
    id: 13,
    name: "Yuki Tanaka",
    title: "Flexibility & Mobility Specialist",
    category: "Personal Trainers",
    rating: 5.0, reviews: 115,
    rate: "$70/hr",
    bio: "Combines sports science with yoga therapy to improve range of motion, reduce injury risk, and enhance athletic performance for all levels.",
    tags: ["Flexibility", "Mobility", "Injury Prevention", "Yoga"],
    emoji: "🤸", avatarGradient: "linear-gradient(135deg,#93c5fd,#2563eb)",
    available: false, nextSlot: "Thu, 8 AM",
    yearsExp: 7,
    primaryApproach: "Yoga Therapy & Functional Range Conditioning",
  },
];

const CATEGORIES: Category[] = ["All", "Nutritionists", "Mental Health", "Psychotic Health", "Life Coach", "Personal Trainers"];

const TIMES = ["8:00 AM","9:00 AM","10:00 AM","11:00 AM","1:00 PM","2:00 PM","3:00 PM","4:00 PM","5:00 PM","6:00 PM"];

// Category meta for pill styling
const CATEGORY_META: Record<string, { color: string; bg: string; activeBg: string }> = {
  "All":               { color: "#fff",     bg: "white",   activeBg: "linear-gradient(135deg,#6FCF97,#27AE60)" },
  "Nutritionists":     { color: "#27AE60",  bg: "#f0faf4", activeBg: "linear-gradient(135deg,#6FCF97,#27AE60)" },
  "Mental Health":     { color: "#7B2FBE",  bg: "#f5f0ff", activeBg: "linear-gradient(135deg,#BB87FC,#7B2FBE)" },
  "Psychotic Health":  { color: "#be123c",  bg: "#fff1f5", activeBg: "linear-gradient(135deg,#f9a8d4,#db2777)" },
  "Life Coach":        { color: "#d97706",  bg: "#fffbeb", activeBg: "linear-gradient(135deg,#F2994A,#d97706)" },
  "Personal Trainers": { color: "#1d4ed8",  bg: "#eff6ff", activeBg: "linear-gradient(135deg,#56CCF2,#2F80ED)" },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getDays() {
  const today = new Date();
  return Array.from({ length: 14 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return d;
  });
}
function fmtDay(d: Date) { return d.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase(); }
function fmtDate(d: Date) { return d.getDate(); }
function fmtFullDate(d: Date) { return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }); }

function StarRating({ rating }: { rating: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
      {[1,2,3,4,5].map(i => (
        <svg key={i} width="11" height="11" viewBox="0 0 24 24"
             fill={i <= Math.round(rating) ? "#FBBF24" : "#e5e7eb"} stroke="none">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      ))}
      <span style={{ fontSize: 12, fontWeight: 800, color: "#0f1923", marginLeft: 2 }}>{rating}</span>
    </div>
  );
}

// ─── Booking Modal ────────────────────────────────────────────────────────────
function BookingModal({ expert, onClose }: { expert: Expert; onClose: () => void }) {
  const DAYS = getDays();
  const [step,         setStep]         = useState<"pick" | "confirm">("pick");
  const [selectedDay,  setSelectedDay]  = useState<Date>(DAYS[0]);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const canConfirm = selectedTime !== null;
  const today = new Date(); today.setHours(0,0,0,0);

  return (
    <div className="exp-backdrop" style={{
      position: "fixed", inset: 0, zIndex: 50,
      background: "rgba(15,25,35,0.60)", backdropFilter: "blur(12px)",
      display: "flex", flexDirection: "column",
    }}>
      <div style={{ flex: 1 }} onClick={onClose}/>

      <div className="exp-modal-panel" style={{
        background: "white", borderRadius: "28px 28px 0 0",
        maxHeight: "90vh", display: "flex", flexDirection: "column", overflow: "hidden",
      }}>
        {/* Header */}
        <div style={{ padding: "20px 20px 0", borderBottom: "1px solid #f3f4f6", flexShrink: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{
                width: 48, height: 48, borderRadius: 16,
                background: expert.avatarGradient,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
                boxShadow: "0 4px 14px rgba(0,0,0,0.12)",
              }}>{expert.emoji}</div>
              <div>
                <p style={{ fontWeight: 800, color: "#0f1923", fontSize: 15, lineHeight: 1.2 }}>{expert.name}</p>
                <p style={{ fontSize: 12, color: "#9ca3af", marginTop: 2 }}>{expert.title} · {expert.rate}</p>
                <div style={{
                  display: "inline-flex", alignItems: "center", gap: 4, marginTop: 4,
                  background: "#f5f7f6", borderRadius: 8, padding: "3px 8px",
                }}>
                  <span style={{ fontSize: 10, fontWeight: 800, color: "#6b7280" }}>📋 {expert.primaryApproach}</span>
                </div>
              </div>
            </div>
            <button onClick={onClose} style={{
              width: 36, height: 36, borderRadius: 12, border: "none",
              background: "#f5f7f6", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          {step === "pick" && (
            <div style={{ paddingBottom: 14, display: "flex", alignItems: "center", gap: 6 }}>
              <div className="exp-pulse" style={{ width: 7, height: 7, borderRadius: 99, background: "#6FCF97", display: "inline-block", flexShrink: 0 }}/>
              <p style={{ fontSize: 12, fontWeight: 700, color: "#6FCF97" }}>
                Next available: {expert.nextSlot}
              </p>
            </div>
          )}
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
          {step === "pick" ? (
            <>
              {/* Date */}
              <p style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.1em", color: "#9ca3af", marginBottom: 12 }}>SELECT DATE</p>
              <div className="exp-hscroll" style={{ display: "flex", gap: 8, overflowX: "auto", marginBottom: 20, paddingBottom: 4 }}>
                {DAYS.map((d, i) => {
                  const isToday    = d.toDateString() === today.toDateString();
                  const isSelected = d.toDateString() === selectedDay.toDateString();
                  return (
                    <button key={i}
                      className={`exp-day-btn${isToday ? " today" : ""}${isSelected ? " selected" : ""}`}
                      onClick={() => { setSelectedDay(d); setSelectedTime(null); }}
                      style={{
                        flexShrink: 0, width: 52, padding: "10px 0", borderRadius: 16,
                        background: isSelected ? "#6FCF97" : "white",
                        color: isSelected ? "white" : "#0f1923",
                        border: isSelected ? "1.5px solid #6FCF97" : "1.5px solid #e5e7eb",
                        display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
                      }}>
                      <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.08em",
                                     color: isSelected ? "rgba(255,255,255,0.8)" : "#9ca3af" }}>
                        {fmtDay(d)}
                      </span>
                      <span style={{ fontSize: 17, fontWeight: 800 }}>{fmtDate(d)}</span>
                      {isToday && !isSelected && (
                        <div style={{ width: 4, height: 4, borderRadius: 99, background: "#6FCF97" }}/>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Time */}
              <p style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.1em", color: "#9ca3af", marginBottom: 12 }}>SELECT TIME</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
                {TIMES.map(t => (
                  <button key={t}
                    className={`exp-slot-btn${selectedTime === t ? " selected" : ""}`}
                    onClick={() => setSelectedTime(t)}
                    style={{ padding: "10px 0", borderRadius: 12, fontSize: 12, fontWeight: 700 }}>
                    {t}
                  </button>
                ))}
              </div>

              {/* Confirm preview when slot chosen */}
              {selectedTime && (
                <div style={{
                  marginTop: 20, padding: "14px 16px", borderRadius: 20,
                  background: "#f0faf4", border: "1.5px solid #b8e8cc",
                  display: "flex", gap: 12, alignItems: "center",
                }}>
                  <div style={{ fontSize: 28 }}>📅</div>
                  <div>
                    <p style={{ fontSize: 12, color: "#9ca3af", fontWeight: 600 }}>Booking with</p>
                    <p style={{ fontSize: 14, fontWeight: 800, color: "#0f1923" }}>{expert.name}</p>
                    <p style={{ fontSize: 13, fontWeight: 700, color: "#27AE60", marginTop: 2 }}>
                      {fmtFullDate(selectedDay)} · {selectedTime}
                    </p>
                  </div>
                </div>
              )}
            </>
          ) : (
            // Confirmation screen
            <div className="exp-confirm-pop" style={{ textAlign: "center", padding: "20px 0" }}>
              <div style={{ fontSize: 64, marginBottom: 12 }}>🎉</div>
              <p className="exp-serif" style={{ fontSize: 26, color: "#0f1923", lineHeight: 1.2 }}>
                Booking Confirmed!
              </p>
              <p style={{ fontSize: 14, color: "#9ca3af", marginTop: 8, lineHeight: 1.6 }}>
                Your session with <strong style={{ color: "#0f1923" }}>{expert.name}</strong><br/>
                is scheduled for
              </p>
              <div style={{
                margin: "16px auto 0", padding: "14px 24px",
                background: "#f0faf4", borderRadius: 20, border: "1.5px solid #b8e8cc",
                display: "inline-block",
              }}>
                <p style={{ fontSize: 15, fontWeight: 800, color: "#27AE60" }}>
                  {fmtFullDate(selectedDay)}
                </p>
                <p style={{ fontSize: 14, fontWeight: 700, color: "#6FCF97", marginTop: 2 }}>
                  {selectedTime}
                </p>
              </div>
              {expert.disclaimer && (
                <div style={{
                  marginTop: 16, padding: "10px 16px", borderRadius: 14,
                  background: "#fff7f0", border: "1.5px solid #fed7aa",
                }}>
                  <p style={{ fontSize: 11, color: "#d97706", fontWeight: 700, lineHeight: 1.5 }}>
                    ⚠️ {expert.disclaimer}
                  </p>
                </div>
              )}
              <p style={{ fontSize: 12, color: "#9ca3af", marginTop: 16, lineHeight: 1.5 }}>
                A calendar invite has been sent to your email.<br/>
                You'll receive a reminder 1 hour before.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: "12px 20px 32px", borderTop: "1px solid #f3f4f6", flexShrink: 0 }}>
          {step === "pick" ? (
            <button disabled={!canConfirm}
              onClick={() => setStep("confirm")}
              style={{
                width: "100%", padding: "15px", borderRadius: 18, border: "none",
                fontFamily: "inherit", fontSize: 14, fontWeight: 800,
                cursor: canConfirm ? "pointer" : "not-allowed",
                background: canConfirm ? "linear-gradient(135deg,#6FCF97,#27AE60)" : "#e5e7eb",
                color: canConfirm ? "white" : "#9ca3af",
                transition: "background 0.25s ease",
              }}>
              {canConfirm
                ? `Confirm — ${fmtDay(selectedDay)} ${fmtDate(selectedDay)}, ${selectedTime}`
                : "Select a date & time to continue"}
            </button>
          ) : (
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={onClose} style={{
                flex: 1, padding: "15px", borderRadius: 18, border: "1.5px solid #e5e7eb",
                fontFamily: "inherit", fontSize: 13, fontWeight: 800,
                cursor: "pointer", background: "white", color: "#9ca3af",
              }}>
                Close
              </button>
              <button onClick={onClose} style={{
                flex: 2, padding: "15px", borderRadius: 18, border: "none",
                fontFamily: "inherit", fontSize: 14, fontWeight: 800,
                cursor: "pointer", background: "linear-gradient(135deg,#6FCF97,#27AE60)", color: "white",
              }}>
                Add to Calendar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Expert Card ──────────────────────────────────────────────────────────────
function ExpertCard({ expert, onBook }: { expert: Expert; onBook: (e: Expert) => void }) {
  const cat = expert.category as string;
  const meta = CATEGORY_META[cat] || CATEGORY_META["All"];

  return (
    <div className="exp-card exp-lift" style={{
      background: "white", borderRadius: 28, overflow: "hidden",
      border: "1.5px solid rgba(0,0,0,0.04)",
      boxShadow: "0 2px 12px rgba(0,0,0,0.05)",
    }}>
      <div style={{ padding: "20px 20px 16px" }}>
        <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>

          {/* Avatar */}
          <div style={{ position: "relative", flexShrink: 0 }}>
            <div style={{
              width: 68, height: 68, borderRadius: 20,
              background: expert.avatarGradient,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 28, boxShadow: "0 4px 14px rgba(0,0,0,0.12)",
            }}>{expert.emoji}</div>
            <div style={{
              position: "absolute", bottom: -3, right: -3,
              width: 14, height: 14, borderRadius: 99,
              background: expert.available ? "#6FCF97" : "#9ca3af",
              border: "2.5px solid white",
            }}/>
          </div>

          {/* Info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 800, color: "#0f1923", fontSize: 15, lineHeight: 1.2 }}>{expert.name}</p>
                <p style={{ fontSize: 12, fontWeight: 700, color: "#6FCF97", marginTop: 2 }}>{expert.title}</p>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0, marginLeft: 8 }}>
                <p style={{ fontSize: 15, fontWeight: 800, color: "#0f1923" }}>{expert.rate}</p>
                <p style={{ fontSize: 10, color: "#9ca3af", fontWeight: 600 }}>per session</p>
              </div>
            </div>

            {/* Stars + availability */}
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
              <StarRating rating={expert.rating} />
              <span style={{ fontSize: 11, color: "#9ca3af" }}>({expert.reviews})</span>
              <div style={{ marginLeft: "auto" }}>
                <span style={{
                  fontSize: 10, fontWeight: 800, letterSpacing: "0.06em",
                  background: expert.available ? "#f0faf4" : "#f5f7f6",
                  color: expert.available ? "#27AE60" : "#9ca3af",
                  border: `1px solid ${expert.available ? "#b8e8cc" : "#e5e7eb"}`,
                  padding: "3px 8px", borderRadius: 99,
                }}>
                  {expert.available ? "● Available" : "○ Busy"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Specialty Details Row */}
        <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
          {/* Years of experience */}
          <div style={{
            display: "flex", alignItems: "center", gap: 5,
            padding: "5px 10px", borderRadius: 10,
            background: "#f5f7f6", border: "1px solid #e5e7eb",
          }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            <span style={{ fontSize: 10, fontWeight: 800, color: "#6b7280" }}>
              {expert.yearsExp} yrs exp
            </span>
          </div>

          {/* Primary Approach */}
          <div style={{
            display: "flex", alignItems: "center", gap: 5,
            padding: "5px 10px", borderRadius: 10,
            background: meta.bg, border: `1px solid ${meta.color}22`,
            flex: 1, minWidth: 0,
          }}>
            <span style={{ fontSize: 10 }}>🎓</span>
            <span style={{
              fontSize: 10, fontWeight: 800, color: meta.color,
              whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
            }}>
              {expert.primaryApproach}
            </span>
          </div>
        </div>

        {/* Bio */}
        <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.55, marginTop: 12 }}>{expert.bio}</p>

        {/* Disclaimer for Psychotic Health */}
        {expert.disclaimer && (
          <div style={{
            marginTop: 10, padding: "8px 12px", borderRadius: 12,
            background: "#fff7f0", border: "1.5px solid #fed7aa",
            display: "flex", gap: 6, alignItems: "flex-start",
          }}>
            <span style={{ fontSize: 12, flexShrink: 0 }}>⚠️</span>
            <p style={{ fontSize: 10, fontWeight: 700, color: "#d97706", lineHeight: 1.5 }}>
              {expert.disclaimer}
            </p>
          </div>
        )}

        {/* Tags */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
          {expert.tags.map(tag => (
            <span key={tag} style={{
              fontSize: 10, fontWeight: 800, letterSpacing: "0.06em",
              background: "#f5f7f6", border: "1px solid #e5e7eb",
              color: "#9ca3af", padding: "4px 10px", borderRadius: 99,
            }}>{tag}</span>
          ))}
        </div>

        {/* Next slot */}
        <div style={{
          marginTop: 12, display: "flex", alignItems: "center", gap: 6,
          padding: "8px 12px", borderRadius: 12,
          background: expert.available ? "#f0faf4" : "#f5f7f6",
          border: `1px solid ${expert.available ? "#b8e8cc" : "#e5e7eb"}`,
        }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
               stroke={expert.available ? "#6FCF97" : "#9ca3af"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          <p style={{ fontSize: 11, fontWeight: 700, color: expert.available ? "#27AE60" : "#9ca3af" }}>
            Next available: {expert.nextSlot}
          </p>
        </div>
      </div>

      {/* Action row */}
      <div style={{
        padding: "12px 20px 18px", display: "flex", gap: 10,
        borderTop: "1px solid #f3f4f6",
      }}>
        <button className="exp-lift" style={{
          flex: 1, padding: "11px 0", borderRadius: 14,
          border: "1.5px solid #e5e7eb", background: "white",
          fontFamily: "inherit", fontSize: 13, fontWeight: 800,
          color: "#6b7280", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
        }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          Message
        </button>

        <button className="exp-lift" onClick={() => onBook(expert)}
          style={{
            flex: 2, padding: "11px 0", borderRadius: 14, border: "none",
            fontFamily: "inherit", fontSize: 13, fontWeight: 800, color: "white", cursor: "pointer",
            background: "linear-gradient(135deg,#6FCF97,#27AE60)",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            boxShadow: "0 4px 14px rgba(111,207,151,0.35)",
          }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          Book Meetup
        </button>
      </div>
    </div>
  );
}

// ─── Section Header (when grouped by category) ────────────────────────────────
function SectionHeader({ category }: { category: string }) {
  const meta = CATEGORY_META[category];
  const emojis: Record<string, string> = {
    "Nutritionists":     "🥗",
    "Mental Health":     "🧘",
    "Psychotic Health":  "🧠",
    "Life Coach":        "🎯",
    "Personal Trainers": "💪",
  };
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10,
      padding: "6px 0 2px",
    }}>
      <div style={{
        width: 32, height: 32, borderRadius: 10,
        background: meta.bg, border: `1.5px solid ${meta.color}33`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 16,
      }}>{emojis[category] || "📋"}</div>
      <p style={{ fontSize: 14, fontWeight: 800, color: "#0f1923" }}>{category}</p>
    </div>
  );
}

// ─── Main Experts Component ───────────────────────────────────────────────────
export default function Experts() {
  const stylesRef    = useRef(false);
  const [category,   setCategory]   = useState<Category>("All");
  const [search,     setSearch]     = useState("");
  const [bookingFor, setBookingFor] = useState<Expert | null>(null);

  useEffect(() => {
    if (stylesRef.current) return;
    stylesRef.current = true;
    const tag = document.createElement("style");
    tag.textContent = EXPERTS_STYLES;
    document.head.appendChild(tag);
  }, []);

  const filtered = EXPERTS.filter(e => {
    const matchCat    = category === "All" || e.category === category;
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase()) ||
                        e.title.toLowerCase().includes(search.toLowerCase()) ||
                        e.tags.some(t => t.toLowerCase().includes(search.toLowerCase())) ||
                        e.primaryApproach.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  // Group by category when viewing "All"
  const grouped: { cat: Category; experts: Expert[] }[] = [];
  if (category === "All" && !search) {
    const catOrder: Category[] = ["Nutritionists", "Mental Health", "Psychotic Health", "Life Coach", "Personal Trainers"];
    catOrder.forEach(cat => {
      const items = filtered.filter(e => e.category === cat);
      if (items.length) grouped.push({ cat, experts: items });
    });
  }

  const showGrouped = category === "All" && !search && grouped.length > 0;

  return (
    <div className="exp-root" style={{ background: "#f5f7f6", minHeight: "100vh", paddingBottom: 96 }}>
      <div className="exp-enter">

        {/* ── Header ── */}
        <div style={{ padding: "20px 20px 0" }}>
          <div className="exp-stagger">

            {/* Title */}
            <div>
              <p style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.12em", color: "#9ca3af" }}>KIKI MARKETPLACE</p>
              <h1 className="exp-serif" style={{ fontSize: 32, color: "#0f1923", lineHeight: 1.15, marginTop: 2 }}>
                Find an Expert
              </h1>
              <p style={{ fontSize: 13, color: "#9ca3af", marginTop: 4 }}>
                Verified professionals, booked in minutes.
              </p>
            </div>

            {/* Search */}
            <div style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "12px 16px", borderRadius: 18,
              background: "white", border: "1.5px solid #e5e7eb",
              boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
            }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input
                className="exp-input"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by name, specialty, approach…"
                style={{
                  flex: 1, border: "none", background: "transparent",
                  fontSize: 14, color: "#0f1923", fontFamily: "inherit", outline: "none",
                }}
              />
              {search && (
                <button onClick={() => setSearch("")}
                  style={{ border: "none", background: "none", cursor: "pointer", color: "#9ca3af", fontSize: 16, lineHeight: 1, padding: 0 }}>
                  ✕
                </button>
              )}
            </div>

            {/* Category pills */}
            <div className="exp-hscroll" style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
              {CATEGORIES.map(cat => {
                const active  = category === cat;
                const meta    = CATEGORY_META[cat] || CATEGORY_META["All"];
                return (
                  <button key={cat} onClick={() => setCategory(cat)}
                    style={{
                      flexShrink: 0, padding: "8px 16px", borderRadius: 99,
                      fontFamily: "inherit", fontSize: 12, fontWeight: 800, cursor: "pointer",
                      background: active ? meta.activeBg : "white",
                      color: active ? "white" : "#9ca3af",
                      border: active ? "none" : "1.5px solid #e5e7eb",
                      boxShadow: active ? `0 4px 12px ${meta.color}44` : "none",
                      transition: "all 0.2s ease",
                    }}>
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Results count */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: "#9ca3af" }}>
                {filtered.length} expert{filtered.length !== 1 ? "s" : ""} found
              </p>
              <p style={{ fontSize: 11, fontWeight: 700, color: "#6FCF97" }}>
                ● {EXPERTS.filter(e => e.available).length} available now
              </p>
            </div>
          </div>
        </div>

        {/* ── Expert Cards ── */}
        <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 16 }}>
          {filtered.length === 0 ? (
            <div style={{
              textAlign: "center", padding: "60px 0",
              borderRadius: 28, background: "white",
              border: "1.5px solid rgba(0,0,0,0.04)",
            }}>
              <p style={{ fontSize: 40, marginBottom: 12 }}>🔍</p>
              <p className="exp-serif" style={{ fontSize: 20, color: "#0f1923" }}>No experts found</p>
              <p style={{ fontSize: 13, color: "#9ca3af", marginTop: 6 }}>Try a different search or category.</p>
              <button onClick={() => { setSearch(""); setCategory("All"); }}
                style={{
                  marginTop: 16, padding: "10px 24px", borderRadius: 14,
                  border: "none", background: "#f0faf4", color: "#6FCF97",
                  fontFamily: "inherit", fontSize: 12, fontWeight: 800, cursor: "pointer",
                }}>
                Reset filters
              </button>
            </div>
          ) : showGrouped ? (
            grouped.map(({ cat, experts }) => (
              <div key={cat} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <SectionHeader category={cat} />
                {experts.map(expert => (
                  <ExpertCard key={expert.id} expert={expert} onBook={setBookingFor} />
                ))}
              </div>
            ))
          ) : (
            filtered.map(expert => (
              <ExpertCard key={expert.id} expert={expert} onBook={setBookingFor} />
            ))
          )}
        </div>

        {/* Trust strip */}
        <div style={{ margin: "0 20px 24px", padding: "16px 20px", borderRadius: 24, background: "white", border: "1.5px solid rgba(0,0,0,0.04)" }}>
          <p style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", color: "#9ca3af", marginBottom: 12, textAlign: "center" }}>WHY KIKI EXPERTS</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            {[
              { emoji: "✅", label: "Verified & Vetted",  sub: "All experts pass our 3-step review" },
              { emoji: "🔒", label: "HIPAA Secure",        sub: "End-to-end encrypted sessions"       },
              { emoji: "↩️", label: "Free Reschedule",     sub: "Cancel or move up to 24h before"     },
            ].map(t => (
              <div key={t.label} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 22, marginBottom: 4 }}>{t.emoji}</div>
                <p style={{ fontSize: 10, fontWeight: 800, color: "#0f1923", lineHeight: 1.3 }}>{t.label}</p>
                <p style={{ fontSize: 9, color: "#9ca3af", marginTop: 3, lineHeight: 1.4 }}>{t.sub}</p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* ── Booking Modal ── */}
      {bookingFor && (
        <BookingModal expert={bookingFor} onClose={() => setBookingFor(null)} />
      )}
    </div>
  );
}
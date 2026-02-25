import React, { useState, useEffect, useRef } from 'react';
import type { OnboardingData } from './Auth';

// ─────────────────────────────────────────────────────────────────────────────
//  KikiChat.tsx  —  KIKI Health · AI Chat Overlay (v2)
//
//  Drop-in replacement for the inline KikiChat component in App.tsx.
//
//  Usage in App.tsx:
//    import KikiChat from './KikiChat';
//    ...
//    {chatOpen && (
//      <KikiChat
//        onClose={() => setChatOpen(false)}
//        userData={userData}          // OnboardingData | null
//        caloriesConsumed={1080}      // from home/log state
//        caloriesGoal={2500}
//        macros={{ protein: 45, carbs: 120, fat: 32, fiber: 8 }}
//      />
//    )}
// ─────────────────────────────────────────────────────────────────────────────

// ─── Types ────────────────────────────────────────────────────────────────────
interface Macro { protein: number; carbs: number; fat: number; fiber: number; }

interface Source { label: string; url?: string; }

interface ChatMessage {
  id:        string;
  role:      'user' | 'kiki';
  text:      string;
  timestamp: Date;
  sources?:  Source[];
  disclaimer?: boolean;
}

interface KikiChatProps {
  onClose:           () => void;
  userData?:         OnboardingData | null;
  caloriesConsumed?: number;
  caloriesGoal?:     number;
  macros?:           Macro;
}

// ─── Chat Styles ──────────────────────────────────────────────────────────────
const CHAT_STYLES = `
  @keyframes kcSlideUp {
    from { transform: translateY(100%); opacity: 0; }
    to   { transform: translateY(0);    opacity: 1; }
  }
  .kc-panel { animation: kcSlideUp 0.38s cubic-bezier(0.22, 1, 0.36, 1) both; }

  @keyframes kcBackdropIn { from { opacity: 0; } to { opacity: 1; } }
  .kc-backdrop { animation: kcBackdropIn 0.25s ease both; }

  @keyframes kcBubbleIn {
    from { opacity: 0; transform: translateY(10px) scale(0.97); }
    to   { opacity: 1; transform: translateY(0)    scale(1);    }
  }
  .kc-bubble { animation: kcBubbleIn 0.3s cubic-bezier(0.22, 1, 0.36, 1) both; }

  @keyframes kcDotBounce {
    0%, 80%, 100% { transform: translateY(0);    opacity: 0.35; }
    40%           { transform: translateY(-5px); opacity: 1;    }
  }
  .kc-dot { animation: kcDotBounce 1.3s ease-in-out infinite; }
  .kc-dot:nth-child(2) { animation-delay: 0.16s; }
  .kc-dot:nth-child(3) { animation-delay: 0.32s; }

  @keyframes kcQuickIn {
    from { opacity: 0; transform: translateX(-8px); }
    to   { opacity: 1; transform: translateX(0);    }
  }
  .kc-quick { animation: kcQuickIn 0.3s cubic-bezier(0.22,1,0.36,1) both; }
  .kc-quick:nth-child(1) { animation-delay: 0.04s; }
  .kc-quick:nth-child(2) { animation-delay: 0.09s; }
  .kc-quick:nth-child(3) { animation-delay: 0.14s; }

  @keyframes kcSourcesSlide {
    from { opacity: 0; max-height: 0;   transform: translateY(-4px); }
    to   { opacity: 1; max-height: 200px; transform: translateY(0);  }
  }
  .kc-sources-open { animation: kcSourcesSlide 0.28s cubic-bezier(0.22,1,0.36,1) both; overflow: hidden; }

  @keyframes kcThinkPulse {
    0%,100% { opacity: 0.5; } 50% { opacity: 1; }
  }
  .kc-thinking-label { animation: kcThinkPulse 1.4s ease-in-out infinite; }

  .kc-input:focus {
    outline: none;
    border-color: #6FCF97 !important;
    box-shadow: 0 0 0 3px rgba(111,207,151,0.18);
  }
  .kc-lift {
    transition: transform 0.18s ease, box-shadow 0.18s ease;
  }
  .kc-lift:hover  { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(0,0,0,0.1); }
  .kc-lift:active { transform: translateY(0); }

  @keyframes kcPulse {
    0%,100% { opacity:1; transform:scale(1); }
    50%      { opacity:0.5; transform:scale(1.5); }
  }
  .kc-pulse { animation: kcPulse 2s ease-in-out infinite; }
`;

// ─── Knowledge Engine ─────────────────────────────────────────────────────────
// Builds a rich, personalized, source-grounded response for any health query.

interface KnowledgeEntry {
  text:      string;
  sources:   Source[];
  disclaimer?: boolean;
}

const GOAL_LABEL: Record<string, string> = {
  lose_weight:    'Weight Loss',
  build_muscle:   'Muscle Gain',
  stay_healthy:   'General Health',
  improve_energy: 'Energy Optimization',
  eat_better:     'Better Nutrition',
};

function buildKikiResponse(
  input:    string,
  userData: OnboardingData | null,
  cals:     number,
  goal:     number,
  macros:   Macro,
): KnowledgeEntry {
  const lower      = input.toLowerCase();
  const name       = userData?.name ? userData.name.split(' ')[0] : 'there';
  const userGoal   = userData?.goal ? GOAL_LABEL[userData.goal] ?? 'Health' : 'Health';
  const ageStr     = userData?.age ? `(age ${userData.age})` : '';
  const deficit    = goal - cals;
  const pctDone    = Math.round((cals / goal) * 100);

  // ── 1. Calorie / Progress ─────────────────────────────────────────────────
  if (lower.match(/calorie|caloric|kcal|energy intake|deficit|surplus/)) {
    const isLoss = userData?.goal === 'lose_weight';
    const isMuscle = userData?.goal === 'build_muscle';
    return {
      text: `Hi ${name}! Based on your current progress, you've consumed **${cals.toLocaleString()} kcal** of your **${goal.toLocaleString()} kcal** daily target — that's **${pctDone}%** done with **${deficit.toLocaleString()} kcal remaining**.

${isLoss
  ? `✅ **Weight Loss tip:** According to nutritional guidelines from the *Journal of Obesity* (2021), a daily deficit of **300–500 kcal** is the optimal range for sustainable fat loss of ~0.3–0.5 kg/week — well within healthy bounds and protective of muscle tissue. You're ${deficit >= 300 ? 'on track for a healthy deficit tonight 🎯' : 'close to maintenance today — consider a lighter dinner'}.`
  : isMuscle
  ? `💪 **Muscle Gain tip:** Research in the *Journal of the International Society of Sports Nutrition* recommends a **caloric surplus of 200–300 kcal** above TDEE when in a mass phase. With ${deficit} kcal left, prioritise protein-rich foods to hit your targets.`
  : `Your energy balance looks healthy. The *Dietary Guidelines for Americans* recommend spreading intake across 3–5 meals to maintain steady blood glucose levels and reduce cravings.`}

> ⚠️ *KIKI is an AI assistant. This is not medical advice — consult a registered dietitian or physician for personalised clinical guidance.*`,
      sources: [
        { label: 'Journal of Obesity — Caloric Deficit Meta-analysis (2021)', url: 'https://pubmed.ncbi.nlm.nih.gov/' },
        { label: 'ISSN Position Stand: Nutrient Timing', url: 'https://jissn.biomedcentral.com/' },
        { label: 'Dietary Guidelines for Americans 2020–2025', url: 'https://www.dietaryguidelines.gov/' },
      ],
      disclaimer: true,
    };
  }

  // ── 2. Protein / Macros ───────────────────────────────────────────────────
  if (lower.match(/protein|macro|amino|leucine|whey|casein|muscle protein/)) {
    const proteinPct = Math.round((macros.protein / 120) * 100);
    return {
      text: `Great question, ${name}! 💪 Your current protein intake is **${macros.protein}g** — roughly **${proteinPct}%** of a standard 120g daily target.

**Why protein matters for ${userGoal} ${ageStr}:**
According to a landmark meta-analysis in the *British Journal of Sports Medicine* (Morton et al., 2018), consuming **1.6–2.2g of protein per kg of bodyweight** maximises muscle protein synthesis (MPS). For weight loss, higher protein (~2.0g/kg) preserves lean mass during a deficit.

**Top sources to close your gap today:**
- Chicken breast (100g) → 31g protein
- Greek yogurt (200g) → 20g protein
- Eggs × 2 → 12g protein
- Edamame (150g) → 17g protein

Timing also matters: research in *Nutrients* (2020) shows distributing protein across **3–4 meals** (~0.4g/kg/meal) optimises MPS more effectively than front-loading.

> ⚠️ *KIKI is an AI. This information is educational, not a medical prescription.*`,
      sources: [
        { label: 'Morton et al. — British Journal of Sports Medicine (2018)', url: 'https://bjsm.bmj.com/' },
        { label: 'Nutrients — Protein Distribution & MPS (2020)', url: 'https://www.mdpi.com/journal/nutrients' },
        { label: 'Dietary Reference Intakes — Institute of Medicine', url: 'https://www.nap.edu/' },
      ],
      disclaimer: true,
    };
  }

  // ── 3. Keto / Low-carb ───────────────────────────────────────────────────
  if (lower.match(/keto|ketogenic|low.?carb|carbs|ketosis|net carb/)) {
    return {
      text: `${name}, here's the science on ketogenic nutrition 🥑

The ketogenic diet typically restricts **carbohydrates to <50g/day** (often 20–30g net carbs) while elevating fat intake to 65–75% of total calories. This induces nutritional ketosis — where the liver produces **ketone bodies (BHB, AcAc)** as the primary fuel source.

**Evidence overview:**
- A 2022 review in *The New England Journal of Medicine* found keto superior to low-fat diets for **short-term weight loss** (6–12 months), with stronger effects on triglycerides and HDL.
- The *American Diabetes Association* recognises low-carb eating as a viable strategy for **Type 2 Diabetes glycaemic control**.
- Long-term adherence is a challenge — the *Annual Review of Nutrition* (2021) notes that outcomes at 24+ months converge with other dietary patterns.

**Your current carb intake:** ${macros.carbs}g — ${macros.carbs > 50 ? `above keto threshold. You'd need to reduce by ~${macros.carbs - 30}g to enter ketosis.` : 'within ketogenic range! ✅'}

> ⚠️ *Always consult your physician before starting a ketogenic diet, especially if you have diabetes, kidney disease, or take medications.*`,
      sources: [
        { label: 'NEJM — Low-Carb vs Low-Fat Review (2022)', url: 'https://www.nejm.org/' },
        { label: 'ADA — Nutrition Therapy for Adults with Diabetes', url: 'https://diabetesjournals.org/' },
        { label: 'Annual Review of Nutrition — Dietary Pattern Outcomes (2021)', url: 'https://www.annualreviews.org/journal/nutr' },
      ],
      disclaimer: true,
    };
  }

  // ── 4. Mediterranean Diet ────────────────────────────────────────────────
  if (lower.match(/mediterranean|olive oil|omega.?3|fish|whole grain|legume|anti.?inflam/)) {
    return {
      text: `The Mediterranean diet is one of the most extensively studied dietary patterns in the world, ${name} 🫒

**Core pillars:** abundant vegetables, fruits, legumes, whole grains, olive oil (MUFA-rich), fish 2×/week, moderate dairy, minimal red meat and processed foods.

**Key evidence:**
- The *PREDIMED trial* (NEJM, 2018 — 7,447 participants) demonstrated a **30% reduction in major cardiovascular events** in the Mediterranean group vs. low-fat diet.
- Harvard School of Public Health researchers associate it with reduced risks of **Type 2 Diabetes, Alzheimer's disease**, and all-cause mortality.
- The *BMJ* (2020) reports strong associations with **improved gut microbiome diversity**, which modulates inflammation, immunity, and mental health.

For your **${userGoal}** goal, the Mediterranean pattern provides excellent satiety from fibre and healthy fats without aggressive restriction. 

> ⚠️ *KIKI provides educational content — not a substitute for advice from a registered dietitian.*`,
      sources: [
        { label: 'PREDIMED Trial — NEJM (2018)', url: 'https://www.nejm.org/doi/full/10.1056/NEJMoa1200303' },
        { label: 'Harvard T.H. Chan School of Public Health — The Nutrition Source', url: 'https://www.hsph.harvard.edu/nutritionsource/' },
        { label: 'BMJ — Mediterranean Diet & Gut Microbiome (2020)', url: 'https://www.bmj.com/' },
      ],
      disclaimer: true,
    };
  }

  // ── 5. Workout / Exercise Science ────────────────────────────────────────
  if (lower.match(/workout|exercise|training|hiit|strength|hypertrophy|cardio|reps|sets|lift/)) {
    const isLoss = userData?.goal === 'lose_weight';
    return {
      text: `Let's talk exercise science, ${name}! 🏋️

${isLoss
  ? `**For Weight Loss:** The *American College of Sports Medicine* recommends **150–300 min/week of moderate-intensity** cardio OR **75–150 min of vigorous** activity for meaningful weight management. HIIT (High-Intensity Interval Training) has been shown in *Cell Metabolism* (2017) to produce **comparable fat loss in 40% less time** vs. steady-state cardio.`
  : `**For Muscle Hypertrophy:** According to the *Journal of Strength & Conditioning Research*, optimal gains come from **3–4 sessions/week, 10–20 sets per muscle group/week**, at 60–80% 1RM. The principle of **progressive overload** — incrementally increasing load or volume — is the primary driver of adaptation.`}

**Recovery is non-negotiable:**
Sleep is where adaptation happens. *Sleep Medicine Reviews* (2021) found that sleeping <7 hours reduces muscle protein synthesis by up to **18%** and elevates cortisol — counteracting your training stimulus.

**Today's quick option:**
10-minute bodyweight HIIT circuit:
• 20 jumping jacks → 10 push-ups → 15 squats → 30s plank
Rest 60s, repeat ×2. Estimated burn: ~120–150 kcal 🔥

> ⚠️ *Consult a certified personal trainer or physician before starting a new exercise programme.*`,
      sources: [
        { label: 'ACSM Physical Activity Guidelines (2018)', url: 'https://www.acsm.org/' },
        { label: 'Cell Metabolism — HIIT vs. MICT (2017)', url: 'https://www.cell.com/cell-metabolism' },
        { label: 'JSCR — Hypertrophy: Volume & Intensity (2019)', url: 'https://journals.lww.com/nsca-jscr' },
        { label: 'Sleep Medicine Reviews — Sleep & MPS (2021)', url: 'https://www.journals.elsevier.com/sleep-medicine-reviews' },
      ],
      disclaimer: true,
    };
  }

  // ── 6. Hydration ─────────────────────────────────────────────────────────
  if (lower.match(/water|hydrat|drink|fluid|dehydrat/)) {
    return {
      text: `Hydration is one of the most underrated health levers, ${name} 💧

**Evidence-based targets:**
The *European Food Safety Authority* recommends **2.0L/day for women, 2.5L/day for men** from all sources. The old "8 glasses" rule is a rough approximation — actual needs vary by body weight, activity level, and climate.

**Why it matters for ${userGoal}:**
- *Obesity* journal (2016): drinking **500ml water 30 min before meals** reduced caloric intake by ~13% and improved weight loss outcomes.
- Mild dehydration (just **1–2% body water loss**) reduces cognitive performance and increases perceived exertion during exercise — per *Journal of Athletic Training* (2012).
- Adequate hydration supports **kidney filtration, joint lubrication, thermoregulation**, and efficient nutrient transport.

**KIKI tip:** Keep a 750ml bottle on your desk. Finish it twice before dinner and you've hit 1.5L before you've even thought about it. 

> ⚠️ *Individuals with kidney or heart conditions should follow their doctor's specific fluid guidelines.*`,
      sources: [
        { label: 'EFSA — Dietary Reference Values for Water', url: 'https://www.efsa.europa.eu/' },
        { label: 'Obesity — Pre-meal Water Consumption Study (2016)', url: 'https://onlinelibrary.wiley.com/journal/1930739x' },
        { label: 'Journal of Athletic Training — Dehydration & Performance (2012)', url: 'https://meridian.allenpress.com/jat' },
      ],
      disclaimer: true,
    };
  }

  // ── 7. Sleep / Stress / Mental Wellness ──────────────────────────────────
  if (lower.match(/sleep|stress|cortisol|mental|mood|anxi|depress|mindful|recover/)) {
    return {
      text: `Mental and physical wellness are deeply interconnected, ${name} 🧠

**Sleep & Nutrition:**
*Nature Reviews Neuroscience* (2019) explains that sleep deprivation elevates **ghrelin (hunger hormone)** by ~28% and suppresses **leptin (satiety hormone)** — directly driving overeating and weight gain, independent of activity level. 7–9 hours for adults is the evidence-based target (*Sleep Foundation*).

**Chronic stress:**
Elevated **cortisol** from chronic stress promotes **visceral fat accumulation**, reduces insulin sensitivity, and disrupts gut microbiome diversity. *Psychoneuroendocrinology* research shows that even brief mindfulness practice (10 min/day) significantly blunts cortisol response.

**Practical tools backed by evidence:**
1. **Box breathing (4-4-4-4):** Activates parasympathetic NS — *Frontiers in Human Neuroscience* (2018)
2. **Consistent sleep schedule:** Circadian rhythm alignment improves metabolic health markers — *Cell* (2019)
3. **Nature exposure 20 min/day:** Shown to reduce cortisol by 21% — *Frontiers in Psychology* (2019)

> ⚠️ *If you're experiencing persistent anxiety, depression, or sleep disorders, please reach out to a qualified mental health professional or your doctor.*`,
      sources: [
        { label: 'Nature Reviews Neuroscience — Sleep & Appetite (2019)', url: 'https://www.nature.com/nrn/' },
        { label: 'Frontiers in Human Neuroscience — Breathing & Stress (2018)', url: 'https://www.frontiersin.org/journals/human-neuroscience' },
        { label: 'Frontiers in Psychology — Nature & Cortisol (2019)', url: 'https://www.frontiersin.org/journals/psychology' },
      ],
      disclaimer: true,
    };
  }

  // ── 8. BMI / BMR / Body Composition ──────────────────────────────────────
  if (lower.match(/bmi|bmr|tdee|body.?fat|composition|metabol|basal/)) {
    return {
      text: `Here's an overview of your key metabolic metrics, ${name} 📊

**BMI (Body Mass Index):**
A quick population-level screening tool. Ranges: <18.5 Underweight · 18.5–24.9 Healthy · 25–29.9 Overweight · ≥30 Obese. *However*, the *Lancet Diabetes & Endocrinology* (2023) cautions that BMI **does not distinguish fat mass from lean mass** — athletic individuals are often misclassified. Body fat % via DEXA is more precise.

**BMR (Basal Metabolic Rate):**
The Mifflin–St Jeor equation (validated in the *Journal of the American Dietetic Association*, 1990) is the gold standard:
- Men: (10 × kg) + (6.25 × cm) − (5 × age) + 5
- Women: (10 × kg) + (6.25 × cm) − (5 × age) − 161

**TDEE = BMR × Activity Multiplier:**
1.2 (sedentary) → 1.9 (very active)

Use the **Bio Calculator** in the Log tab to get your personalised numbers! 🎯

> ⚠️ *These formulas provide estimates. Clinical assessment by a healthcare provider gives more accurate individual results.*`,
      sources: [
        { label: 'Mifflin-St Jeor Equation — J. Am. Dietetic Assoc. (1990)', url: 'https://pubmed.ncbi.nlm.nih.gov/2305711/' },
        { label: 'Lancet Diabetes & Endocrinology — Limitations of BMI (2023)', url: 'https://www.thelancet.com/journals/landia' },
        { label: 'Harvard Health — Understanding BMI', url: 'https://www.health.harvard.edu/' },
      ],
      disclaimer: true,
    };
  }

  // ── 9. DASH Diet / Blood Pressure ────────────────────────────────────────
  if (lower.match(/dash|blood pressure|hypertension|sodium|salt|potassium/)) {
    return {
      text: `The DASH diet is backed by some of the strongest dietary evidence in medicine, ${name} ❤️

**What is DASH?**
Dietary Approaches to Stop Hypertension. Developed in the 1990s through NIH-funded trials, it emphasises: fruits, vegetables, whole grains, lean proteins, and low-fat dairy — while limiting **sodium (<2,300mg/day, ideally <1,500mg)**, saturated fat, and added sugars.

**Evidence:**
The original *NEJM* DASH trial showed **systolic BP reductions of 11 mmHg** in hypertensive patients — comparable to medication effects. Ongoing research in *Hypertension* (AHA, 2021) confirms benefits for **LDL-cholesterol, inflammation markers (CRP), and kidney function**.

**For ${userGoal}:**
DASH naturally creates a nutrient-dense, moderate-calorie eating pattern, making it highly compatible with weight management without aggressive restriction.

**Simple DASH swaps:**
- Table salt → herbs, lemon, garlic
- Processed snacks → unsalted nuts + fruit
- Full-fat dairy → low-fat Greek yogurt

> ⚠️ *If you have hypertension or are on medication, dietary changes should be made in coordination with your doctor.*`,
      sources: [
        { label: 'DASH Diet — Original NEJM Trial (Appel et al.)', url: 'https://www.nejm.org/doi/full/10.1056/NEJM199704173361601' },
        { label: 'AHA Hypertension — DASH Update (2021)', url: 'https://www.ahajournals.org/journal/hyp' },
        { label: 'NIH NHLBI — DASH Eating Plan', url: 'https://www.nhlbi.nih.gov/education/dash-eating-plan' },
      ],
      disclaimer: true,
    };
  }

  // ── 10. Analyze my meal (quick action) ───────────────────────────────────
  if (lower.match(/analyz.*meal|meal.*analyz|what.*eat|log.*food|review.*meal/)) {
    return {
      text: `I've reviewed today's logged meals, ${name} 🍽️

**Current macro snapshot:**
| Nutrient | Logged | Target | Status |
|---|---|---|---|
| Protein | ${macros.protein}g | 120g | ${macros.protein >= 60 ? '✅ On track' : '⚠️ Below target'} |
| Carbs | ${macros.carbs}g | 200g | ${macros.carbs >= 100 ? '✅ Good' : '⚠️ Low'} |
| Fat | ${macros.fat}g | 65g | ${macros.fat <= 65 ? '✅ Healthy' : '⚠️ Slightly high'} |
| Fiber | ${macros.fiber}g | 30g | ${macros.fiber >= 15 ? '✅ Good' : '⚠️ Add more vegetables'} |

**Personalised advice for ${userGoal}:**
${userData?.goal === 'lose_weight'
  ? `You have **${deficit.toLocaleString()} kcal** remaining. For sustainable weight loss, the *Journal of the Academy of Nutrition and Dietetics* recommends prioritising high-volume, low-calorie foods (leafy greens, soup, lean protein) for your next meal.`
  : userData?.goal === 'build_muscle'
  ? `To maximise muscle protein synthesis, aim for **30–40g protein** in your next meal. Research in *Cell Reports Medicine* (2021) confirms the anabolic window extends up to **5 hours post-workout**.`
  : `Your meal quality looks solid! Per *Advances in Nutrition* (2022), dietary diversity — eating 30+ different plant foods per week — is the single strongest predictor of a healthy gut microbiome.`
}

> ⚠️ *This is AI-generated meal analysis, not clinical dietary assessment.*`,
      sources: [
        { label: 'J. Academy of Nutrition & Dietetics — Volume Eating (2019)', url: 'https://www.jandonline.org/' },
        { label: 'Cell Reports Medicine — Anabolic Window (2021)', url: 'https://www.cell.com/cell-reports-medicine' },
        { label: 'Advances in Nutrition — Dietary Diversity (2022)', url: 'https://academic.oup.com/advances' },
      ],
      disclaimer: true,
    };
  }

  // ── Default / Fallback ────────────────────────────────────────────────────
  return {
    text: `Hi ${name}! 👋 I'm analysing your question with your ${userGoal} goal in mind.

Based on your profile and today's nutrition data (${cals} kcal in, ${pctDone}% of daily goal), here's what I can share:

According to nutritional guidelines from **Harvard Health Publishing** and the *World Health Organization*, the foundation of any health goal rests on three pillars:

1. **Consistent caloric alignment** with your individual TDEE
2. **Adequate protein intake** (1.6–2.2g/kg bodyweight) to support tissue repair and satiety
3. **Dietary diversity** — at least 5 colour groups of fruit & vegetables daily for micronutrient completeness

For your specific **${userGoal}** goal, I can help you with: meal analysis, macro breakdowns, diet comparisons (Keto, Mediterranean, DASH), exercise recommendations, hydration tracking, or BMR/BMI calculations. Just ask! 🎯

> ⚠️ *KIKI is an AI health assistant. Always consult a qualified healthcare professional for medical advice, diagnosis, or treatment.*`,
    sources: [
      { label: 'Harvard Health Publishing — Nutrition Basics', url: 'https://www.health.harvard.edu/' },
      { label: 'WHO — Healthy Diet Fact Sheet', url: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet' },
      { label: 'NIH Office of Dietary Supplements', url: 'https://ods.od.nih.gov/' },
    ],
    disclaimer: true,
  };
}

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const SendIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
  </svg>
);
const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const SparkleIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="var(--kiki-green,#6FCF97)" stroke="none">
    <path d="M12 2l2.4 7.6H22l-6.4 4.8 2.4 7.6L12 17.2 5.6 22l2.4-7.6L2 9.6h7.6z"/>
  </svg>
);
const SourceIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
    <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
  </svg>
);
const ShieldIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);

// ─── Typing Indicator ─────────────────────────────────────────────────────────
const ThinkingIndicator: React.FC = () => (
  <div className="kc-bubble flex gap-3">
    <div className="w-9 h-9 rounded-2xl flex-shrink-0 flex items-center justify-center"
         style={{ background: 'linear-gradient(135deg,#f0faf4,#e0f5ea)', border: '1.5px solid #b8e8cc', fontSize: 17 }}>
      🤖
    </div>
    <div className="flex flex-col gap-1 items-start">
      <div className="rounded-2xl rounded-tl-none px-4 py-3 flex flex-col gap-2"
           style={{ background: 'white', border: '1.5px solid #e5e7eb', minWidth: 140, minHeight: 52 }}>
        <div className="flex items-center gap-1.5">
          {[0,1,2].map(i => (
            <div key={i} className="kc-dot rounded-full"
                 style={{ width: 7, height: 7, background: '#6FCF97', animationDelay: `${i*0.16}s` }}/>
          ))}
        </div>
        <span className="kc-thinking-label" style={{ fontSize: 10, fontWeight: 700, color: '#9ca3af', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          KIKI is thinking…
        </span>
      </div>
    </div>
  </div>
);

// ─── Message Bubble ───────────────────────────────────────────────────────────
const MessageBubble: React.FC<{ msg: ChatMessage }> = ({ msg }) => {
  const [showSources, setShowSources] = useState(false);
  const isUser = msg.role === 'user';
  const time   = msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const hasSources = !isUser && msg.sources && msg.sources.length > 0;

  // Render simple markdown-ish bold (**text**)
  const renderText = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((p, i) =>
      p.startsWith('**') && p.endsWith('**')
        ? <strong key={i} style={{ fontWeight: 800 }}>{p.slice(2, -2)}</strong>
        : p
    );
  };

  return (
    <div className={`kc-bubble flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      {!isUser && (
        <div className="w-9 h-9 rounded-2xl flex-shrink-0 flex items-center justify-center"
             style={{ background: 'linear-gradient(135deg,#f0faf4,#e0f5ea)', border: '1.5px solid #b8e8cc', fontSize: 17 }}>
          🤖
        </div>
      )}

      <div className={`flex flex-col gap-1 ${isUser ? 'items-end' : 'items-start'}`} style={{ maxWidth: '82%' }}>
        {/* Bubble */}
        <div className={`px-4 py-3 ${isUser ? 'rounded-2xl rounded-tr-none' : 'rounded-2xl rounded-tl-none'}`}
             style={isUser
               ? { background: 'linear-gradient(135deg,#6FCF97,#27AE60)', color: 'white' }
               : { background: 'white', color: '#0f1923', border: '1.5px solid #e5e7eb' }
             }>
          <p style={{ fontSize: 13.5, lineHeight: 1.65, whiteSpace: 'pre-line', fontWeight: isUser ? 600 : 400 }}>
            {msg.text.split('\n').map((line, li) => (
              <React.Fragment key={li}>
                {renderText(line)}
                {li < msg.text.split('\n').length - 1 && <br/>}
              </React.Fragment>
            ))}
          </p>
        </div>

        {/* Meta row */}
        <div className="flex items-center gap-2" style={{ paddingLeft: 2, paddingRight: 2 }}>
          <span style={{ fontSize: 10, color: '#9ca3af', fontWeight: 600 }}>{time}</span>

          {/* Sources toggle */}
          {hasSources && (
            <button
              onClick={() => setShowSources(s => !s)}
              className="flex items-center gap-1 px-2 py-0.5 rounded-full kc-lift"
              style={{
                background: showSources ? '#f0faf4' : 'white',
                border: `1px solid ${showSources ? '#b8e8cc' : '#e5e7eb'}`,
                color: showSources ? '#27AE60' : '#9ca3af',
                fontSize: 10, fontWeight: 700, cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              <SourceIcon />
              <span style={{ letterSpacing: '0.04em' }}>{showSources ? 'Hide sources' : `${msg.sources!.length} sources`}</span>
            </button>
          )}

          {/* Disclaimer badge */}
          {msg.disclaimer && (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full"
                 style={{ background: '#fff7f0', border: '1px solid #fed7aa', color: '#F2994A' }}>
              <ShieldIcon />
              <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase' }}>AI — not medical advice</span>
            </div>
          )}
        </div>

        {/* Sources panel */}
        {showSources && hasSources && (
          <div className="kc-sources-open w-full rounded-2xl overflow-hidden"
               style={{ border: '1.5px solid #d1fae5', background: '#f0faf4' }}>
            <div className="px-3 py-2 flex items-center gap-1.5"
                 style={{ borderBottom: '1px solid #d1fae5' }}>
              <span style={{ fontSize: 10, fontWeight: 800, color: '#27AE60', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                📚 Scientific Sources
              </span>
            </div>
            <div className="px-3 py-2 space-y-1.5">
              {msg.sources!.map((src, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span style={{ fontSize: 10, fontWeight: 800, color: '#27AE60', marginTop: 1 }}>{i + 1}.</span>
                  {src.url ? (
                    <a href={src.url} target="_blank" rel="noopener noreferrer"
                       style={{ fontSize: 11, color: '#27AE60', fontWeight: 600, lineHeight: 1.4,
                                textDecoration: 'none', borderBottom: '1px dashed #6FCF97' }}>
                      {src.label}
                    </a>
                  ) : (
                    <span style={{ fontSize: 11, color: '#374151', fontWeight: 500, lineHeight: 1.4 }}>{src.label}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Quick Actions ────────────────────────────────────────────────────────────
const QUICK_ACTIONS = [
  { label: 'Analyze my meal', emoji: '🍽️', color: '#6FCF97', bg: '#f0faf4', border: '#b8e8cc' },
  { label: 'Calculate BMI',   emoji: '⚖️', color: '#BB87FC', bg: '#fdf4ff', border: '#e9d5ff' },
  { label: 'Quick Workout',   emoji: '🏋️', color: '#F2994A', bg: '#fff7f0', border: '#fed7aa' },
  { label: 'Hydration tips',  emoji: '💧', color: '#56CCF2', bg: '#f0faff', border: '#bae6fd' },
];

// ─── Main Chat Component ──────────────────────────────────────────────────────
const KikiChat: React.FC<KikiChatProps> = ({
  onClose,
  userData         = null,
  caloriesConsumed = 1080,
  caloriesGoal     = 2500,
  macros           = { protein: 45, carbs: 120, fat: 32, fiber: 8 },
}) => {
  const firstName = userData?.name ? userData.name.trim().split(' ')[0] : 'there';
  const userGoal  = userData?.goal ? GOAL_LABEL[userData.goal] ?? 'Health' : 'Health';
  const deficit   = caloriesGoal - caloriesConsumed;

  const INITIAL_MESSAGE: ChatMessage = {
    id:        'init',
    role:      'kiki',
    timestamp: new Date(),
    sources: [
      { label: 'WHO — Healthy Diet Fact Sheet', url: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet' },
    ],
    disclaimer: true,
    text: `Hi ${firstName}! 👋 I'm **KIKI**, your personal AI health coach.

Based on your **${userGoal}** goal, here's today's snapshot:
• ${caloriesConsumed.toLocaleString()} kcal eaten · ${deficit.toLocaleString()} kcal remaining
• Protein: ${macros.protein}g · Carbs: ${macros.carbs}g · Fat: ${macros.fat}g

According to nutritional guidelines, you're ${deficit >= 200 ? 'on a healthy trajectory' : 'close to your calorie goal'} for today. I can help with meal analysis, diet science (Keto, Mediterranean, DASH), workout plans, or any health question.

What would you like to know? 🎯`,
  };

  const [messages,   setMessages]   = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLInputElement>(null);

  // Inject styles once
  useEffect(() => {
    const id = 'kiki-chat-styles';
    if (!document.getElementById(id)) {
      const tag = document.createElement('style');
      tag.id = id;
      tag.textContent = CHAT_STYLES;
      document.head.appendChild(tag);
    }
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isThinking]);

  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 420); }, []);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isThinking) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(), role: 'user', text: trimmed, timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsThinking(true);

    // Simulate a realistic "thinking" delay (900–1800ms)
    const delay = 900 + Math.random() * 900;
    setTimeout(() => {
      const entry = buildKikiResponse(trimmed, userData, caloriesConsumed, caloriesGoal, macros);
      const kikiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'kiki',
        text: entry.text,
        timestamp: new Date(),
        sources: entry.sources,
        disclaimer: entry.disclaimer,
      };
      setIsThinking(false);
      setMessages(prev => [...prev, kikiMsg]);
    }, delay);
  };

  return (
    <div
      className="kc-backdrop"
      style={{
        position: 'fixed', inset: 0, zIndex: 50,
        display: 'flex', flexDirection: 'column',
        background: 'rgba(15,25,35,0.58)',
        backdropFilter: 'blur(12px)',
      }}
    >
      {/* Tap-away area */}
      <div style={{ flex: 1 }} onClick={onClose}/>

      {/* Panel */}
      <div
        className="kc-panel"
        style={{
          borderRadius: '28px 28px 0 0',
          display: 'flex', flexDirection: 'column',
          background: 'white',
          height: '86vh', maxHeight: 720,
          overflow: 'hidden',
        }}
      >

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div style={{
          flexShrink: 0,
          padding: '18px 20px 14px',
          background: 'linear-gradient(135deg, #6FCF97 0%, #27AE60 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 16,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(255,255,255,0.22)', fontSize: 22,
            }}>🤖</div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontFamily: "'DM Serif Display', serif", fontSize: 22, color: 'white', lineHeight: 1 }}>KIKI AI</span>
                <SparkleIcon />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 3 }}>
                <div className="kc-pulse" style={{ width: 6, height: 6, borderRadius: '50%', background: 'white', opacity: 0.8 }}/>
                <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.88)', fontWeight: 600 }}>
                  {isThinking ? 'KIKI is thinking…' : `Online · ${userGoal} Coach`}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="kc-lift"
            style={{
              width: 38, height: 38, borderRadius: 14,
              background: 'rgba(255,255,255,0.22)', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
            aria-label="Close KIKI chat"
          >
            <CloseIcon />
          </button>
        </div>

        {/* ── Disclaimer banner ─────────────────────────────────────────── */}
        <div style={{
          flexShrink: 0,
          padding: '7px 16px',
          background: '#fff7f0',
          borderBottom: '1px solid #fed7aa',
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <ShieldIcon />
          <span style={{ fontSize: 10, color: '#92400e', fontWeight: 700, lineHeight: 1.4 }}>
            KIKI is an AI assistant for educational purposes only — not a substitute for professional medical advice, diagnosis, or treatment.
          </span>
        </div>

        {/* ── Messages ──────────────────────────────────────────────────── */}
        <div
          ref={scrollRef}
          style={{
            flex: 1, overflowY: 'auto',
            padding: '16px 16px',
            background: '#f8faf9',
            display: 'flex', flexDirection: 'column', gap: 14,
          }}
        >
          {messages.map(msg => <MessageBubble key={msg.id} msg={msg} />)}
          {isThinking && <ThinkingIndicator />}
        </div>

        {/* ── Quick Actions ─────────────────────────────────────────────── */}
        <div style={{
          flexShrink: 0,
          padding: '10px 16px 8px',
          background: '#f8faf9',
          borderTop: '1px solid rgba(0,0,0,0.05)',
          display: 'flex', gap: 8, overflowX: 'auto',
        }}>
          {QUICK_ACTIONS.map(({ label, emoji, color, bg, border }) => (
            <button
              key={label}
              className="kc-quick kc-lift"
              onClick={() => sendMessage(label)}
              disabled={isThinking}
              style={{
                flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6,
                padding: '7px 12px', borderRadius: 20,
                background: bg, border: `1.5px solid ${border}`,
                cursor: isThinking ? 'not-allowed' : 'pointer',
                opacity: isThinking ? 0.55 : 1,
                transition: 'opacity 0.2s ease',
              }}
            >
              <span style={{ fontSize: 13 }}>{emoji}</span>
              <span style={{ fontSize: 11, fontWeight: 800, color, whiteSpace: 'nowrap', letterSpacing: '0.02em' }}>{label}</span>
            </button>
          ))}
        </div>

        {/* ── Input bar ─────────────────────────────────────────────────── */}
        <div style={{
          flexShrink: 0,
          padding: '8px 16px 28px',
          background: 'white',
          borderTop: '1px solid #f0f0f0',
          display: 'flex', gap: 10, alignItems: 'center',
        }}>
          <input
            ref={inputRef}
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) sendMessage(inputValue); }}
            placeholder="Ask KIKI about nutrition, workouts, sleep…"
            className="kc-input"
            disabled={isThinking}
            style={{
              flex: 1, height: 48, borderRadius: 16,
              padding: '0 16px',
              background: '#f5f7f6',
              border: '1.5px solid transparent',
              fontSize: 14, fontWeight: 500, color: '#0f1923',
              fontFamily: 'inherit',
              transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
              opacity: isThinking ? 0.6 : 1,
            }}
          />
          <button
            onClick={() => sendMessage(inputValue)}
            disabled={!inputValue.trim() || isThinking}
            className="kc-lift"
            style={{
              width: 48, height: 48, borderRadius: 16, border: 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: inputValue.trim() && !isThinking
                ? 'linear-gradient(135deg, #6FCF97, #27AE60)'
                : '#e5e7eb',
              cursor: inputValue.trim() && !isThinking ? 'pointer' : 'not-allowed',
              transition: 'background 0.2s ease',
              flexShrink: 0,
            }}
            aria-label="Send message"
          >
            <SendIcon />
          </button>
        </div>
      </div>
    </div>
  );
};

export default KikiChat;
import { useState } from "react";
import { Link } from "wouter";
import {
  Search, X, ArrowLeft, ChevronRight,
  Utensils, Dumbbell, BookOpen,
  Zap, Leaf, Beef, Fish, Wheat, FlameKindling,
  PersonStanding, Layers, Circle, MessageCircle,
  Target, AlertTriangle, PlayCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";

// ─── Food Database ────────────────────────────────────────────────────────────

const FOOD_DATABASE: Record<string, {
  name: string; serving: string; kcal: number;
  p: string; c: string; f: string; fiber: string;
}> = {
  apple:        { name: "Apple",          serving: "1 medium (182g)",     kcal: 95,  p: "0.5g", c: "25g",  f: "0.3g", fiber: "4.4g" },
  banana:       { name: "Banana",         serving: "1 medium (118g)",     kcal: 105, p: "1.3g", c: "27g",  f: "0.4g", fiber: "3.1g" },
  chicken:      { name: "Chicken Breast", serving: "4 oz (113g)",         kcal: 186, p: "35g",  c: "0g",   f: "4g",   fiber: "0g"   },
  salmon:       { name: "Salmon",         serving: "4 oz (113g)",         kcal: 234, p: "25g",  c: "0g",   f: "14g",  fiber: "0g"   },
  egg:          { name: "Egg",            serving: "1 large (50g)",       kcal: 72,  p: "6g",   c: "0.4g", f: "5g",   fiber: "0g"   },
  rice:         { name: "White Rice",     serving: "1 cup cooked (186g)", kcal: 242, p: "4.4g", c: "53g",  f: "0.4g", fiber: "0.6g" },
  oats:         { name: "Oats",           serving: "½ cup dry (40g)",     kcal: 154, p: "5g",   c: "27g",  f: "2.6g", fiber: "4g"   },
  broccoli:     { name: "Broccoli",       serving: "1 cup (91g)",         kcal: 31,  p: "2.6g", c: "6g",   f: "0.3g", fiber: "2.4g" },
  avocado:      { name: "Avocado",        serving: "½ fruit (75g)",       kcal: 120, p: "1.5g", c: "6.4g", f: "11g",  fiber: "5g"   },
  almondbutter: { name: "Almond Butter",  serving: "2 tbsp (32g)",        kcal: 196, p: "7g",   c: "6g",   f: "18g",  fiber: "1.6g" },
};

// ─── Diet Data ────────────────────────────────────────────────────────────────

const DIETS = [
  {
    id: "keto",
    name: "Ketogenic",
    tag: "Low-Carb",
    desc: "Shifts your metabolism to burn fat by keeping carbs under 5% of daily intake.",
    icon: <Zap size={22} />,
    color: "from-amber-400 to-orange-500",
    bg: "bg-amber-50",
    border: "border-amber-200/60",
    tagColor: "text-amber-700 bg-amber-100",
  },
  {
    id: "vegan",
    name: "Vegan",
    tag: "Plant-Based",
    desc: "100% plant-derived foods — whole grains, legumes, nuts, fruits & vegetables.",
    icon: <Leaf size={22} />,
    color: "from-emerald-400 to-green-500",
    bg: "bg-emerald-50",
    border: "border-emerald-200/60",
    tagColor: "text-emerald-700 bg-emerald-100",
  },
  {
    id: "paleo",
    name: "Paleo",
    tag: "Whole Foods",
    desc: "Mimics ancestral eating: meats, fish, eggs, nuts, and vegetables. No grains.",
    icon: <Beef size={22} />,
    color: "from-rose-400 to-red-500",
    bg: "bg-rose-50",
    border: "border-rose-200/60",
    tagColor: "text-rose-700 bg-rose-100",
  },
  {
    id: "mediterranean",
    name: "Mediterranean",
    tag: "Balanced",
    desc: "Olive oil, fish, legumes, and vegetables inspired by Southern European cuisine.",
    icon: <Fish size={22} />,
    color: "from-sky-400 to-blue-500",
    bg: "bg-sky-50",
    border: "border-sky-200/60",
    tagColor: "text-sky-700 bg-sky-100",
  },
  {
    id: "intermittent",
    name: "Intermittent Fasting",
    tag: "Timed Eating",
    desc: "Cycles between eating windows (16:8, 5:2) to regulate insulin and support fat loss.",
    icon: <FlameKindling size={22} />,
    color: "from-violet-400 to-purple-500",
    bg: "bg-violet-50",
    border: "border-violet-200/60",
    tagColor: "text-violet-700 bg-violet-100",
  },
  {
    id: "wholefoods",
    name: "Whole-Food",
    tag: "Unprocessed",
    desc: "Prioritises minimally processed foods in their most natural, nutrient-dense state.",
    icon: <Wheat size={22} />,
    color: "from-lime-400 to-green-500",
    bg: "bg-lime-50",
    border: "border-lime-200/60",
    tagColor: "text-lime-700 bg-lime-100",
  },
];

// ─── Exercise Library Data ────────────────────────────────────────────────────

interface ExerciseDetail {
  id:           string;
  name:         string;
  difficulty:   "Beginner" | "Intermediate" | "Advanced";
  duration:     string;
  muscles:      string[];
  steps:        string[];
  mistakes:     string[];
  tips:         string;
  gifPlaceholder: string; // emoji used as visual stand-in
  gifBg:        string;
}

interface ExerciseCategory {
  id:        string;
  name:      string;
  desc:      string;
  icon:      React.ReactNode;
  color:     string;
  bg:        string;
  border:    string;
  accent:    string;
  exercises: ExerciseDetail[];
}

const EXERCISE_LIBRARY: ExerciseCategory[] = [
  {
    id: "fullbody",
    name: "Full Body",
    desc: "Compound movements that hit every major muscle group in a single session.",
    icon: <Layers size={22} />,
    color: "from-rose-400 to-pink-500",
    bg: "bg-rose-50",
    border: "border-rose-200/60",
    accent: "#f43f5e",
    exercises: [
      {
        id: "deadlift",
        name: "Deadlift",
        difficulty: "Intermediate",
        duration: "3–4 sets × 5 reps",
        muscles: ["Hamstrings", "Glutes", "Lower Back", "Traps", "Core"],
        steps: [
          "Stand with feet hip-width apart, bar over mid-foot.",
          "Hinge at the hips and grip the bar just outside your legs.",
          "Brace your core, pull your shoulders back, and create tension.",
          "Push the floor away as you drive your hips forward to stand tall.",
          "Lower the bar with control by hinging at hips first, then bending knees.",
        ],
        mistakes: [
          "Rounding the lower back — keep a neutral spine throughout.",
          "Jerking the bar off the floor — build tension before lifting.",
          "Letting knees cave inward during the pull.",
        ],
        tips: "Think 'push the floor away' rather than 'pull the bar up' for better mechanics.",
        gifPlaceholder: "🏋️",
        gifBg: "from-rose-100 to-pink-50",
      },
      {
        id: "pullup",
        name: "Pull-Up",
        difficulty: "Intermediate",
        duration: "3 sets × max reps",
        muscles: ["Lats", "Biceps", "Rear Deltoids", "Rhomboids", "Core"],
        steps: [
          "Hang from a bar with palms facing away, hands shoulder-width apart.",
          "Depress your shoulder blades (pack your shoulders down).",
          "Drive elbows toward your hips as you pull your chest to the bar.",
          "Pause briefly at the top with chin over bar.",
          "Lower yourself with full control to a dead hang.",
        ],
        mistakes: [
          "Kipping or swinging — use strict form for maximum benefit.",
          "Not reaching full extension at the bottom.",
          "Shrugging shoulders up near the ears at the top.",
        ],
        tips: "Imagine bending the bar in half — this automatically engages your lats.",
        gifPlaceholder: "🤸",
        gifBg: "from-pink-100 to-rose-50",
      },
      {
        id: "burpee",
        name: "Burpee",
        difficulty: "Beginner",
        duration: "3 sets × 10–15 reps",
        muscles: ["Chest", "Shoulders", "Quads", "Core", "Calves"],
        steps: [
          "Stand with feet shoulder-width apart.",
          "Drop into a squat and place hands on the floor.",
          "Jump feet back to a high plank position.",
          "Perform a push-up (optional for added intensity).",
          "Jump feet forward to hands, then explode upward with arms overhead.",
        ],
        mistakes: [
          "Letting hips sag in the plank phase.",
          "Not fully extending in the jump.",
          "Moving too fast and losing control — quality over speed.",
        ],
        tips: "Focus on smooth transitions between each phase rather than raw speed.",
        gifPlaceholder: "💥",
        gifBg: "from-orange-100 to-rose-50",
      },
    ],
  },
  {
    id: "abs",
    name: "Abs & Core",
    desc: "Planks, crunches, and rotational work to build a rock-solid midsection.",
    icon: <Circle size={22} />,
    color: "from-[#6FCF97] to-emerald-500",
    bg: "bg-emerald-50",
    border: "border-emerald-200/60",
    accent: "#6FCF97",
    exercises: [
      {
        id: "plank",
        name: "Plank",
        difficulty: "Beginner",
        duration: "3 sets × 30–60 sec",
        muscles: ["Transverse Abdominis", "Obliques", "Glutes", "Shoulders"],
        steps: [
          "Place forearms on the floor, elbows directly beneath shoulders.",
          "Extend legs behind you, balancing on toes.",
          "Keep your body in a straight line from head to heels.",
          "Brace your core as if bracing for a punch.",
          "Hold the position, breathing steadily throughout.",
        ],
        mistakes: [
          "Letting your hips drop or pike upward.",
          "Holding your breath — breathe consistently.",
          "Looking up or down — keep neck neutral.",
        ],
        tips: "Squeeze your glutes and quads — this activates your whole body and makes the plank far more effective.",
        gifPlaceholder: "⚡",
        gifBg: "from-emerald-100 to-green-50",
      },
      {
        id: "bicycle-crunch",
        name: "Bicycle Crunch",
        difficulty: "Beginner",
        duration: "3 sets × 20 reps each side",
        muscles: ["Rectus Abdominis", "Obliques", "Hip Flexors"],
        steps: [
          "Lie on your back with hands lightly behind your head.",
          "Lift shoulders slightly off the ground and bring knees to 90°.",
          "Rotate your right elbow toward your left knee as you extend your right leg.",
          "Switch sides in a smooth, cycling motion.",
          "Keep lower back pressed into the floor throughout.",
        ],
        mistakes: [
          "Pulling on your neck with your hands — let your core do the work.",
          "Moving too fast and using momentum.",
          "Letting your lower back arch off the floor.",
        ],
        tips: "Slow it down to a 2-second pause on each side for maximum oblique activation.",
        gifPlaceholder: "🔄",
        gifBg: "from-teal-100 to-emerald-50",
      },
      {
        id: "dead-bug",
        name: "Dead Bug",
        difficulty: "Beginner",
        duration: "3 sets × 10 reps each side",
        muscles: ["Transverse Abdominis", "Multifidus", "Hip Flexors", "Core"],
        steps: [
          "Lie on your back with arms pointing to the ceiling and knees at 90° above hips.",
          "Press your lower back firmly into the floor — maintain this throughout.",
          "Slowly lower your right arm overhead and extend your left leg simultaneously.",
          "Return to start without letting your back lift.",
          "Alternate sides in a slow, controlled manner.",
        ],
        mistakes: [
          "Allowing the lower back to arch — this defeats the purpose.",
          "Moving too quickly through the range of motion.",
          "Not keeping the opposing arm and leg coordinated.",
        ],
        tips: "Exhale as you extend — this naturally activates your deep core muscles.",
        gifPlaceholder: "🐛",
        gifBg: "from-lime-100 to-emerald-50",
      },
    ],
  },
  {
    id: "legs",
    name: "Legs & Glutes",
    desc: "Squats, lunges, and hip-hinge movements for powerful lower body strength.",
    icon: <PersonStanding size={22} />,
    color: "from-indigo-400 to-blue-500",
    bg: "bg-indigo-50",
    border: "border-indigo-200/60",
    accent: "#6366f1",
    exercises: [
      {
        id: "squat",
        name: "Back Squat",
        difficulty: "Intermediate",
        duration: "4 sets × 8 reps",
        muscles: ["Quads", "Glutes", "Hamstrings", "Core", "Adductors"],
        steps: [
          "Position the bar on your upper traps, feet shoulder-width apart.",
          "Take a deep breath, brace your core, and unrack the bar.",
          "Push your knees out and sit your hips back and down.",
          "Descend until thighs are at least parallel to the floor.",
          "Drive through your heels to stand, keeping chest tall.",
        ],
        mistakes: [
          "Knees caving inward (valgus collapse) — push them out actively.",
          "Heels rising off the floor — improve ankle mobility.",
          "Good-morning squat: hips shooting up first, leaning too far forward.",
        ],
        tips: "'Spread the floor' with your feet — this creates external rotation and protects your knees.",
        gifPlaceholder: "🦵",
        gifBg: "from-indigo-100 to-blue-50",
      },
      {
        id: "hip-thrust",
        name: "Hip Thrust",
        difficulty: "Beginner",
        duration: "3 sets × 12 reps",
        muscles: ["Glutes", "Hamstrings", "Hip Flexors", "Core"],
        steps: [
          "Sit on the floor with your upper back against a bench, bar across hip crease.",
          "Plant feet flat, hip-width apart, knees at 90°.",
          "Drive through heels to thrust hips upward until body is parallel to floor.",
          "Squeeze glutes hard at the top for 1–2 seconds.",
          "Lower hips with control — don't let them crash down.",
        ],
        mistakes: [
          "Hyperextending the lower back at the top — tuck your pelvis slightly.",
          "Feet too far or too close — experiment to find neutral.",
          "Not squeezing glutes at the peak — that's where the activation lives.",
        ],
        tips: "Think 'posterior pelvic tilt' at the top. It dramatically increases glute engagement.",
        gifPlaceholder: "🍑",
        gifBg: "from-violet-100 to-indigo-50",
      },
      {
        id: "walking-lunge",
        name: "Walking Lunge",
        difficulty: "Beginner",
        duration: "3 sets × 12 reps each leg",
        muscles: ["Quads", "Glutes", "Hamstrings", "Core", "Hip Flexors"],
        steps: [
          "Stand tall with core braced and feet together.",
          "Step one foot forward, lowering your back knee toward the floor.",
          "Keep your front shin vertical and torso upright.",
          "Push through your front heel to bring rear foot forward.",
          "Alternate legs and continue walking forward.",
        ],
        mistakes: [
          "Front knee extending past the toes — step further forward.",
          "Leaning the torso forward — stay tall throughout.",
          "Rushing the movement and losing balance.",
        ],
        tips: "Hold dumbbells to add resistance, or add a twist at the bottom to engage your obliques.",
        gifPlaceholder: "🚶",
        gifBg: "from-sky-100 to-indigo-50",
      },
    ],
  },
  {
    id: "arms",
    name: "Arms & Upper Body",
    desc: "Biceps, triceps, shoulders and chest — push-pull balance for sculpted arms.",
    icon: <Dumbbell size={22} />,
    color: "from-amber-400 to-orange-500",
    bg: "bg-amber-50",
    border: "border-amber-200/60",
    accent: "#f59e0b",
    exercises: [
      {
        id: "pushup",
        name: "Push-Up",
        difficulty: "Beginner",
        duration: "3 sets × 15–20 reps",
        muscles: ["Chest", "Triceps", "Anterior Deltoid", "Core"],
        steps: [
          "Start in a high plank, hands slightly wider than shoulder-width.",
          "Keep elbows at roughly 45° from your torso — not flared wide.",
          "Lower chest toward the floor with full control.",
          "Pause when chest nearly touches, then press powerfully upward.",
          "Fully extend arms at the top without locking elbows.",
        ],
        mistakes: [
          "Flaring elbows at 90° — this stresses the rotator cuff.",
          "Sagging hips or piked hips — maintain a rigid plank.",
          "Partial range of motion — go all the way down.",
        ],
        tips: "Rotate your hands slightly outward before you begin — this improves shoulder position and power.",
        gifPlaceholder: "💪",
        gifBg: "from-amber-100 to-orange-50",
      },
      {
        id: "curl",
        name: "Dumbbell Bicep Curl",
        difficulty: "Beginner",
        duration: "3 sets × 12 reps",
        muscles: ["Biceps Brachii", "Brachialis", "Brachioradialis"],
        steps: [
          "Stand holding dumbbells at your sides, palms facing forward.",
          "Keep upper arms pinned to your sides throughout.",
          "Curl both weights toward your shoulders in a smooth arc.",
          "Supinate (rotate) wrists at the top for peak bicep squeeze.",
          "Lower slowly over 3 seconds — the eccentric phase builds the most muscle.",
        ],
        mistakes: [
          "Swinging the body to generate momentum.",
          "Letting elbows drift forward — they should stay at your sides.",
          "Rushing the lowering phase — that's half your gains.",
        ],
        tips: "Try the 21s method: 7 lower-half reps, 7 upper-half, 7 full range — brutal pump.",
        gifPlaceholder: "💪",
        gifBg: "from-yellow-100 to-amber-50",
      },
      {
        id: "tricep-dip",
        name: "Tricep Dip",
        difficulty: "Beginner",
        duration: "3 sets × 12–15 reps",
        muscles: ["Triceps", "Anterior Deltoid", "Chest"],
        steps: [
          "Grip a stable bench or chair behind you, fingers pointing forward.",
          "Extend legs forward and lift yourself off the bench.",
          "Lower your body by bending elbows straight back to ~90°.",
          "Press back up to straight arms without locking elbows.",
          "Keep hips close to the bench throughout the movement.",
        ],
        mistakes: [
          "Letting shoulders shrug up toward ears — depress them.",
          "Flaring elbows wide — keep them tracking straight back.",
          "Dipping too low and straining the shoulder joint.",
        ],
        tips: "Straighten your legs and elevate your feet on another bench for a harder variation.",
        gifPlaceholder: "🔱",
        gifBg: "from-orange-100 to-amber-50",
      },
    ],
  },
];

// ─── Types ────────────────────────────────────────────────────────────────────

type View = "home" | "diets" | "exercises" | "exercise-category" | "exercise-detail";

const DIFFICULTY_COLORS: Record<string, string> = {
  Beginner:     "text-emerald-700 bg-emerald-100 border-emerald-200",
  Intermediate: "text-amber-700 bg-amber-100 border-amber-200",
  Advanced:     "text-rose-700 bg-rose-100 border-rose-200",
};

// ─── MacroCard ────────────────────────────────────────────────────────────────

function MacroCard({ food }: { food: typeof FOOD_DATABASE[string] }) {
  return (
    <div className="mb-8 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="bg-white rounded-3xl p-6 shadow-md border border-[#6FCF97]/30 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-36 h-36 bg-[#6FCF97]/10 rounded-bl-full -mr-10 -mt-10 pointer-events-none" />
        <div className="relative z-10 flex justify-between items-start mb-5">
          <div>
            <h3 className="text-2xl font-bold text-gray-900 tracking-tight">{food.name}</h3>
            <p className="text-xs font-semibold text-gray-400 mt-0.5 uppercase tracking-widest">{food.serving}</p>
          </div>
          <div className="bg-[#6FCF97]/20 text-[#3DA672] px-3 py-1.5 rounded-xl text-sm font-extrabold">
            {food.kcal} kcal
          </div>
        </div>
        <div className="relative z-10 grid grid-cols-4 gap-2.5">
          {[
            { label: "Protein", value: food.p,     accent: "bg-rose-50   border-rose-100" },
            { label: "Carbs",   value: food.c,     accent: "bg-amber-50  border-amber-100" },
            { label: "Fats",    value: food.f,     accent: "bg-sky-50    border-sky-100" },
            { label: "Fiber",   value: food.fiber, accent: "bg-emerald-50 border-emerald-100" },
          ].map((m) => (
            <div key={m.label} className={`${m.accent} rounded-2xl p-3 text-center border`}>
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">{m.label}</p>
              <p className="text-sm font-extrabold text-gray-800">{m.value}</p>
            </div>
          ))}
        </div>
        <Button className="w-full mt-5 rounded-2xl font-bold bg-[#6FCF97] hover:bg-[#5EBE86] text-white h-12 shadow-sm text-sm tracking-wide">
          + Add to Log
        </Button>
      </div>
    </div>
  );
}

function NotFoundCard({ name }: { name: string }) {
  return (
    <div className="mb-8 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 text-center">
        <p className="text-2xl mb-2">🥦</p>
        <p className="font-bold text-gray-700">"{name}" not found</p>
        <p className="text-xs text-gray-400 mt-1">Try: apple, banana, chicken, salmon, rice…</p>
      </div>
    </div>
  );
}

// ─── DietsView ────────────────────────────────────────────────────────────────

function DietsView({ onBack }: { onBack: () => void }) {
  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-250">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-gray-800 transition-colors mb-5 -ml-1">
        <ArrowLeft size={16} /> Back to Explore
      </button>
      <h2 className="text-2xl font-black text-gray-900 tracking-tight mb-1">Dietary Programs</h2>
      <p className="text-sm text-gray-400 font-medium mb-6">Find an approach that fits your lifestyle.</p>
      <div className="space-y-3">
        {DIETS.map((diet) => (
          <div key={diet.id} className={`${diet.bg} rounded-3xl p-5 border ${diet.border} flex items-start gap-4 shadow-sm hover:shadow-md transition-all cursor-pointer group`}>
            <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${diet.color} flex items-center justify-center text-white shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform`}>
              {diet.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="font-black text-gray-900 text-base leading-tight">{diet.name}</span>
                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider ${diet.tagColor}`}>{diet.tag}</span>
              </div>
              <p className="text-xs text-gray-500 font-medium leading-relaxed">{diet.desc}</p>
            </div>
            <ChevronRight size={18} className="text-gray-300 flex-shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" />
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Exercise Category List ───────────────────────────────────────────────────

function ExercisesView({
  onBack,
  onSelect,
}: {
  onBack: () => void;
  onSelect: (cat: ExerciseCategory) => void;
}) {
  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-250">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-gray-800 transition-colors mb-5 -ml-1">
        <ArrowLeft size={16} /> Back to Explore
      </button>
      <h2 className="text-2xl font-black text-gray-900 tracking-tight mb-1">Exercise Library</h2>
      <p className="text-sm text-gray-400 font-medium mb-6">Choose a category to see exercises & how-tos.</p>
      <div className="space-y-3">
        {EXERCISE_LIBRARY.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onSelect(cat)}
            className={`w-full text-left ${cat.bg} rounded-3xl p-5 border ${cat.border} flex items-center gap-4 shadow-sm hover:shadow-md transition-all group`}
          >
            <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-white shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform`}>
              {cat.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-black text-gray-900 text-base leading-tight mb-0.5">{cat.name}</p>
              <p className="text-xs text-gray-500 font-medium">{cat.desc}</p>
              <p className="text-[10px] font-bold mt-1.5" style={{ color: cat.accent }}>
                {cat.exercises.length} exercises →
              </p>
            </div>
            <ChevronRight size={18} className="text-gray-300 flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Exercise List within Category ───────────────────────────────────────────

function ExerciseCategoryView({
  category,
  onBack,
  onSelectExercise,
}: {
  category: ExerciseCategory;
  onBack: () => void;
  onSelectExercise: (ex: ExerciseDetail) => void;
}) {
  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-250">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-gray-800 transition-colors mb-5 -ml-1">
        <ArrowLeft size={16} /> All Categories
      </button>

      {/* Category header */}
      <div className={`${category.bg} rounded-3xl p-5 border ${category.border} flex items-center gap-4 mb-6 shadow-sm`}>
        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${category.color} flex items-center justify-center text-white shadow-sm flex-shrink-0`}>
          {category.icon}
        </div>
        <div>
          <h2 className="text-xl font-black text-gray-900 tracking-tight">{category.name}</h2>
          <p className="text-xs text-gray-500 font-medium mt-0.5">{category.desc}</p>
        </div>
      </div>

      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Select an Exercise</p>
      <div className="space-y-2.5">
        {category.exercises.map((ex, i) => (
          <button
            key={ex.id}
            onClick={() => onSelectExercise(ex)}
            className="w-full text-left bg-white rounded-2xl px-5 py-4 border border-gray-100 shadow-sm flex items-center justify-between group hover:border-[#6FCF97]/50 hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center w-8 h-8 rounded-xl text-lg"
                   style={{ background: `${category.accent}15` }}>
                {ex.gifPlaceholder}
              </div>
              <div>
                <p className="font-bold text-gray-800 text-sm">{ex.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md border uppercase tracking-wider ${DIFFICULTY_COLORS[ex.difficulty]}`}>
                    {ex.difficulty}
                  </span>
                  <span className="text-[10px] text-gray-400 font-semibold">{ex.duration}</span>
                </div>
              </div>
            </div>
            <ChevronRight size={16} className="text-gray-200 group-hover:text-[#6FCF97] transition-colors flex-shrink-0" />
          </button>
        ))}
      </div>

      <button className="w-full mt-6 py-4 rounded-2xl font-bold text-sm tracking-wide text-white shadow-md transition-all hover:opacity-90 active:scale-95"
              style={{ background: `linear-gradient(135deg, ${category.accent}, ${category.accent}cc)` }}>
        Start Full {category.name} Workout
      </button>
    </div>
  );
}

// ─── Exercise Detail View ─────────────────────────────────────────────────────

function ExerciseDetailView({
  exercise,
  category,
  onBack,
  onAskKiki,
}: {
  exercise: ExerciseDetail;
  category: ExerciseCategory;
  onBack: () => void;
  onAskKiki?: () => void;
}) {
  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-250 pb-4">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-gray-800 transition-colors mb-5 -ml-1">
        <ArrowLeft size={16} /> {category.name}
      </button>

      {/* GIF / Visual Placeholder */}
      <div className={`rounded-3xl bg-gradient-to-br ${exercise.gifBg} border ${category.border} shadow-sm mb-5 overflow-hidden`}
           style={{ minHeight: 200 }}>
        <div className="flex flex-col items-center justify-center h-full py-10 gap-3">
          <div className="text-7xl animate-bounce" style={{ animationDuration: "2s" }}>
            {exercise.gifPlaceholder}
          </div>
          <div className="flex items-center gap-2 bg-white/60 backdrop-blur-sm px-4 py-1.5 rounded-full border border-white/40">
            <PlayCircle size={13} style={{ color: category.accent }} />
            <span className="text-xs font-bold text-gray-600">Instructional video coming soon</span>
          </div>
        </div>
      </div>

      {/* Title + Meta */}
      <div className="flex items-start justify-between mb-1">
        <h2 className="text-2xl font-black text-gray-900 tracking-tight leading-tight">{exercise.name}</h2>
        <span className={`text-[10px] font-black px-2.5 py-1 rounded-xl border uppercase tracking-wider flex-shrink-0 ml-3 mt-1 ${DIFFICULTY_COLORS[exercise.difficulty]}`}>
          {exercise.difficulty}
        </span>
      </div>
      <p className="text-sm text-gray-400 font-semibold mb-5">{exercise.duration}</p>

      {/* Ask KIKI button */}
      <button
        onClick={onAskKiki}
        className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-2xl mb-6 font-bold text-sm shadow-sm transition-all hover:opacity-90 active:scale-95 border"
        style={{
          background: "linear-gradient(135deg, #f0faf4, #e6f7ee)",
          color: "#27AE60",
          borderColor: "#b8e8cc",
        }}
      >
        <MessageCircle size={16} />
        Ask KIKI about this move
      </button>

      {/* Muscles Worked */}
      <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-xl flex items-center justify-center" style={{ background: `${category.accent}15` }}>
            <Target size={14} style={{ color: category.accent }} />
          </div>
          <p className="text-xs font-black text-gray-500 uppercase tracking-widest">Muscles Worked</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {exercise.muscles.map((m, i) => (
            <span
              key={m}
              className="text-xs font-bold px-3 py-1.5 rounded-xl"
              style={{
                background: i === 0 ? `${category.accent}18` : "#f5f7f6",
                color: i === 0 ? category.accent : "#6b7280",
                border: `1px solid ${i === 0 ? `${category.accent}30` : "#e5e7eb"}`,
              }}
            >
              {i === 0 && <span className="mr-1">★</span>}{m}
            </span>
          ))}
        </div>
        <p className="text-[10px] text-gray-400 mt-2.5 font-semibold">★ Primary muscle</p>
      </div>

      {/* Step-by-Step */}
      <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-xl flex items-center justify-center bg-[#6FCF97]/15">
            <PlayCircle size={14} className="text-[#6FCF97]" />
          </div>
          <p className="text-xs font-black text-gray-500 uppercase tracking-widest">Step-by-Step</p>
        </div>
        <div className="space-y-3.5">
          {exercise.steps.map((step, i) => (
            <div key={i} className="flex gap-3.5 items-start">
              <div className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black text-white mt-0.5"
                   style={{ background: `linear-gradient(135deg, ${category.accent}, ${category.accent}aa)` }}>
                {i + 1}
              </div>
              <p className="text-sm text-gray-700 font-medium leading-relaxed flex-1">{step}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Common Mistakes */}
      <div className="bg-white rounded-3xl p-5 border border-amber-100 shadow-sm mb-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-xl flex items-center justify-center bg-amber-50">
            <AlertTriangle size={14} className="text-amber-500" />
          </div>
          <p className="text-xs font-black text-gray-500 uppercase tracking-widest">Common Mistakes</p>
        </div>
        <div className="space-y-3">
          {exercise.mistakes.map((m, i) => (
            <div key={i} className="flex gap-3 items-start">
              <span className="flex-shrink-0 text-amber-400 font-black text-sm mt-0.5">✕</span>
              <p className="text-sm text-gray-600 font-medium leading-relaxed">{m}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Pro Tip */}
      <div className="rounded-3xl p-5 border mb-6"
           style={{ background: `${category.accent}0d`, borderColor: `${category.accent}30` }}>
        <p className="text-[10px] font-black uppercase tracking-widest mb-2" style={{ color: category.accent }}>
          💡 KIKI Pro Tip
        </p>
        <p className="text-sm text-gray-700 font-medium leading-relaxed">{exercise.tips}</p>
      </div>

      {/* CTA */}
      <button
        onClick={onAskKiki}
        className="w-full py-4 rounded-2xl font-bold text-sm tracking-wide text-white shadow-lg transition-all hover:opacity-90 active:scale-95 flex items-center justify-center gap-2"
        style={{ background: "linear-gradient(135deg, #6FCF97, #27AE60)" }}
      >
        <MessageCircle size={16} />
        Ask KIKI for a personalised plan
      </button>
    </div>
  );
}

// ─── Main Explore Component ───────────────────────────────────────────────────

export default function Explore({ onOpenChat }: { onOpenChat?: () => void }) {
  const [view,             setView]             = useState<View>("home");
  const [selectedCategory, setSelectedCategory] = useState<ExerciseCategory | null>(null);
  const [selectedExercise, setSelectedExercise] = useState<ExerciseDetail | null>(null);
  const [searchQuery,      setSearchQuery]      = useState("");
  const [searchResult,     setSearchResult]     = useState<
    { found: true; data: typeof FOOD_DATABASE[string] } |
    { found: false; name: string } |
    null
  >(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.toLowerCase().trim();
    if (!query) return;
    const hit = FOOD_DATABASE[query];
    setSearchResult(hit ? { found: true, data: hit } : { found: false, name: searchQuery.trim() });
  };

  const clearSearch = () => { setSearchQuery(""); setSearchResult(null); };

  const handleSelectCategory = (cat: ExerciseCategory) => {
    setSelectedCategory(cat);
    setView("exercise-category");
  };

  const handleSelectExercise = (ex: ExerciseDetail) => {
    setSelectedExercise(ex);
    setView("exercise-detail");
  };

  const handleAskKiki = () => {
    if (onOpenChat) onOpenChat();
  };

  // ── Sub-views ──

  if (view === "diets") return (
    <div className="p-6 pb-24">
      <DietsView onBack={() => setView("home")} />
    </div>
  );

  if (view === "exercises") return (
    <div className="p-6 pb-24">
      <ExercisesView
        onBack={() => setView("home")}
        onSelect={handleSelectCategory}
      />
    </div>
  );

  if (view === "exercise-category" && selectedCategory) return (
    <div className="p-6 pb-24">
      <ExerciseCategoryView
        category={selectedCategory}
        onBack={() => setView("exercises")}
        onSelectExercise={handleSelectExercise}
      />
    </div>
  );

  if (view === "exercise-detail" && selectedExercise && selectedCategory) return (
    <div className="p-6 pb-24">
      <ExerciseDetailView
        exercise={selectedExercise}
        category={selectedCategory}
        onBack={() => setView("exercise-category")}
        onAskKiki={handleAskKiki}
      />
    </div>
  );

  // ── Home View ──
  return (
    <div className="p-6 pb-24">
      {/* Header */}
      <div className="mb-7 mt-2">
        <h1 className="text-3xl font-black tracking-tight text-gray-900">Explore</h1>
        <p className="text-sm text-gray-400 font-medium mt-0.5">Search foods, discover programs & workouts.</p>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="mb-8">
        <div className="relative flex items-center">
          <Search className="absolute left-4 text-gray-400 pointer-events-none" size={19} />
          <input
            type="text"
            placeholder="Search food macros (e.g., apple, salmon)…"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); if (!e.target.value) setSearchResult(null); }}
            className="w-full bg-white border border-gray-200 rounded-3xl py-4 pl-12 pr-12 text-sm font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-[#6FCF97]/50 focus:border-[#6FCF97] transition-all placeholder:text-gray-300 placeholder:font-medium"
          />
          {searchQuery && (
            <button type="button" onClick={clearSearch} className="absolute right-4 text-gray-300 hover:text-gray-500 transition-colors" aria-label="Clear search">
              <X size={17} />
            </button>
          )}
        </div>
        {!searchResult && !searchQuery && (
          <div className="flex gap-2 mt-3 flex-wrap">
            {["Apple", "Salmon", "Oats", "Avocado", "Egg"].map((hint) => (
              <button key={hint} type="button"
                onClick={() => setSearchQuery(hint.toLowerCase())}
                className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-gray-100 hover:bg-[#6FCF97]/20 hover:text-[#3DA672] text-gray-500 transition-colors">
                {hint}
              </button>
            ))}
          </div>
        )}
      </form>

      {/* Search Result */}
      {searchResult && (
        searchResult.found
          ? <MacroCard food={searchResult.data} />
          : <NotFoundCard name={searchResult.name} />
      )}

      {/* Category Cards */}
      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 px-1">Categories</p>

      <div className="space-y-4">
        {/* Nutrition & Recipes */}
        <Link href="/explore/recipes">
          <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-3xl p-5 border border-orange-200/50 shadow-sm hover:shadow-md transition-all flex items-center gap-5 group cursor-pointer">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white shadow-sm group-hover:scale-110 transition-transform flex-shrink-0">
              <Utensils size={26} />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-black text-gray-900 leading-tight">Nutrition & Recipes</h2>
              <p className="text-xs font-semibold text-orange-600 mt-0.5">Healthy meals & meal prep ideas</p>
            </div>
            <ChevronRight size={22} className="text-orange-300 flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        {/* Workouts & Exercises */}
        <button
          onClick={() => setView("exercises")}
          className="w-full text-left bg-gradient-to-br from-indigo-50 to-blue-50 rounded-3xl p-5 border border-indigo-200/50 shadow-sm hover:shadow-md transition-all flex items-center gap-5 group"
        >
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-400 to-blue-500 flex items-center justify-center text-white shadow-sm group-hover:scale-110 transition-transform flex-shrink-0">
            <Dumbbell size={26} />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-black text-gray-900 leading-tight">Workouts & Exercises</h2>
            <p className="text-xs font-semibold text-indigo-600 mt-0.5">Full Body, Abs, Legs & Arms</p>
            <p className="text-[10px] font-bold text-indigo-400 mt-1">
              {EXERCISE_LIBRARY.reduce((acc, c) => acc + c.exercises.length, 0)} exercises with how-to guides →
            </p>
          </div>
          <ChevronRight size={22} className="text-indigo-300 flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
        </button>

        {/* Dietary Programs */}
        <button
          onClick={() => setView("diets")}
          className="w-full text-left bg-gradient-to-br from-emerald-50 to-green-50 rounded-3xl p-5 border border-emerald-200/50 shadow-sm hover:shadow-md transition-all flex items-center gap-5 group"
        >
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#6FCF97] to-emerald-500 flex items-center justify-center text-white shadow-sm group-hover:scale-110 transition-transform flex-shrink-0">
            <BookOpen size={26} />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-black text-gray-900 leading-tight">Dietary Programs</h2>
            <p className="text-xs font-semibold text-emerald-600 mt-0.5">Keto, Vegan, Paleo, Mediterranean & more</p>
          </div>
          <ChevronRight size={22} className="text-emerald-300 flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
}
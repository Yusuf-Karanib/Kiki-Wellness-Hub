import { useState } from "react";
import { Link } from "wouter";
import {
  Search, X, ArrowLeft, ChevronRight,
  Utensils, Dumbbell, BookOpen,
  Zap, Leaf, Beef, Fish, Wheat, FlameKindling,
  PersonStanding, Layers, Circle
} from "lucide-react";
import { Button } from "@/components/ui/button";

// ─── Food Database ────────────────────────────────────────────────────────────

const FOOD_DATABASE: Record<string, {
  name: string; serving: string; kcal: number;
  p: string; c: string; f: string; fiber: string;
}> = {
  apple:        { name: "Apple",          serving: "1 medium (182g)",  kcal: 95,  p: "0.5g", c: "25g",  f: "0.3g", fiber: "4.4g" },
  banana:       { name: "Banana",         serving: "1 medium (118g)",  kcal: 105, p: "1.3g", c: "27g",  f: "0.4g", fiber: "3.1g" },
  chicken:      { name: "Chicken Breast", serving: "4 oz (113g)",      kcal: 186, p: "35g",  c: "0g",   f: "4g",   fiber: "0g"   },
  salmon:       { name: "Salmon",         serving: "4 oz (113g)",      kcal: 234, p: "25g",  c: "0g",   f: "14g",  fiber: "0g"   },
  egg:          { name: "Egg",            serving: "1 large (50g)",    kcal: 72,  p: "6g",   c: "0.4g", f: "5g",   fiber: "0g"   },
  rice:         { name: "White Rice",     serving: "1 cup cooked (186g)", kcal: 242, p: "4.4g", c: "53g", f: "0.4g", fiber: "0.6g" },
  oats:         { name: "Oats",           serving: "½ cup dry (40g)",  kcal: 154, p: "5g",   c: "27g",  f: "2.6g", fiber: "4g"   },
  broccoli:     { name: "Broccoli",       serving: "1 cup (91g)",      kcal: 31,  p: "2.6g", c: "6g",   f: "0.3g", fiber: "2.4g" },
  avocado:      { name: "Avocado",        serving: "½ fruit (75g)",    kcal: 120, p: "1.5g", c: "6.4g", f: "11g",  fiber: "5g"   },
  almondbutter: { name: "Almond Butter",  serving: "2 tbsp (32g)",     kcal: 196, p: "7g",   c: "6g",   f: "18g",  fiber: "1.6g" },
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

// ─── Exercise Data ────────────────────────────────────────────────────────────

const EXERCISE_CATEGORIES = [
  {
    id: "abs",
    name: "Abs & Core",
    desc: "Planks, crunches, and rotational work to build a rock-solid midsection.",
    icon: <Circle size={22} />,
    color: "from-[#6FCF97] to-emerald-500",
    bg: "bg-emerald-50",
    border: "border-emerald-200/60",
    exercises: ["Plank", "Bicycle Crunch", "Leg Raise", "Russian Twist", "Mountain Climber", "Dead Bug"],
  },
  {
    id: "legs",
    name: "Legs & Glutes",
    desc: "Squats, lunges, and hip-hinge movements for powerful lower body strength.",
    icon: <PersonStanding size={22} />,
    color: "from-indigo-400 to-blue-500",
    bg: "bg-indigo-50",
    border: "border-indigo-200/60",
    exercises: ["Back Squat", "Romanian Deadlift", "Walking Lunge", "Hip Thrust", "Leg Press", "Calf Raise"],
  },
  {
    id: "fullbody",
    name: "Full Body",
    desc: "Compound movements that hit every major muscle group in a single session.",
    icon: <Layers size={22} />,
    color: "from-rose-400 to-pink-500",
    bg: "bg-rose-50",
    border: "border-rose-200/60",
    exercises: ["Deadlift", "Pull-Up", "Push-Up", "Kettlebell Swing", "Burpee", "Clean & Press"],
  },
  {
    id: "upper",
    name: "Upper Body",
    desc: "Chest, back, shoulders and arms — push and pull balance for symmetry.",
    icon: <Dumbbell size={22} />,
    color: "from-amber-400 to-orange-500",
    bg: "bg-amber-50",
    border: "border-amber-200/60",
    exercises: ["Bench Press", "Bent-Over Row", "Overhead Press", "Pull-Up", "Tricep Dip", "Face Pull"],
  },
];

// ─── Types ────────────────────────────────────────────────────────────────────

type View = "home" | "diets" | "exercises" | "exercise-detail";

// ─── MacroCard ────────────────────────────────────────────────────────────────

function MacroCard({ food }: { food: typeof FOOD_DATABASE[string] }) {
  return (
    <div className="mb-8 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="bg-white rounded-3xl p-6 shadow-md border border-[#6FCF97]/30 relative overflow-hidden">
        {/* Decorative blob */}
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

// ─── NotFoundCard ─────────────────────────────────────────────────────────────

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
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-gray-800 transition-colors mb-5 -ml-1"
        data-testid="button-back-diets"
      >
        <ArrowLeft size={16} /> Back to Explore
      </button>

      <h2 className="text-2xl font-black text-gray-900 tracking-tight mb-1">Dietary Programs</h2>
      <p className="text-sm text-gray-400 font-medium mb-6">Find an approach that fits your lifestyle.</p>

      <div className="space-y-3">
        {DIETS.map((diet) => (
          <div
            key={diet.id}
            className={`${diet.bg} rounded-3xl p-5 border ${diet.border} flex items-start gap-4 shadow-sm hover:shadow-md transition-all cursor-pointer group`}
            data-testid={`diet-card-${diet.id}`}
          >
            {/* Icon */}
            <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${diet.color} flex items-center justify-center text-white shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform`}>
              {diet.icon}
            </div>
            {/* Text */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="font-black text-gray-900 text-base leading-tight">{diet.name}</span>
                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider ${diet.tagColor}`}>
                  {diet.tag}
                </span>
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

// ─── ExercisesView ────────────────────────────────────────────────────────────

function ExercisesView({
  onBack,
  onSelect,
}: {
  onBack: () => void;
  onSelect: (cat: (typeof EXERCISE_CATEGORIES)[number]) => void;
}) {
  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-250">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-gray-800 transition-colors mb-5 -ml-1"
        data-testid="button-back-exercises"
      >
        <ArrowLeft size={16} /> Back to Explore
      </button>

      <h2 className="text-2xl font-black text-gray-900 tracking-tight mb-1">Workouts & Exercises</h2>
      <p className="text-sm text-gray-400 font-medium mb-6">Choose a category to get started.</p>

      <div className="space-y-3">
        {EXERCISE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onSelect(cat)}
            className={`w-full text-left ${cat.bg} rounded-3xl p-5 border ${cat.border} flex items-center gap-4 shadow-sm hover:shadow-md transition-all group`}
            data-testid={`exercise-category-${cat.id}`}
          >
            <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-white shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform`}>
              {cat.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-black text-gray-900 text-base leading-tight mb-0.5">{cat.name}</p>
              <p className="text-xs text-gray-500 font-medium truncate">{cat.desc}</p>
            </div>
            <ChevronRight size={18} className="text-gray-300 flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── ExerciseDetailView ───────────────────────────────────────────────────────

function ExerciseDetailView({
  category,
  onBack,
}: {
  category: (typeof EXERCISE_CATEGORIES)[number];
  onBack: () => void;
}) {
  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-250">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-gray-800 transition-colors mb-5 -ml-1"
        data-testid="button-back-exercise-detail"
      >
        <ArrowLeft size={16} /> All Categories
      </button>

      {/* Header */}
      <div className={`${category.bg} rounded-3xl p-5 border ${category.border} flex items-center gap-4 mb-6 shadow-sm`}>
        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${category.color} flex items-center justify-center text-white shadow-sm flex-shrink-0`}>
          {category.icon}
        </div>
        <div>
          <h2 className="text-xl font-black text-gray-900 tracking-tight">{category.name}</h2>
          <p className="text-xs text-gray-500 font-medium">{category.desc}</p>
        </div>
      </div>

      {/* Exercise List */}
      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Featured Movements</p>
      <div className="space-y-2.5">
        {category.exercises.map((ex, i) => (
          <div
            key={ex}
            className="bg-white rounded-2xl px-5 py-4 border border-gray-100 shadow-sm flex items-center justify-between group hover:border-[#6FCF97]/50 hover:shadow-md transition-all cursor-pointer"
            data-testid={`exercise-item-${ex.toLowerCase().replace(/\s+/g, "-")}`}
          >
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-black text-gray-300 w-5 text-right">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-bold text-gray-800 text-sm">{ex}</span>
            </div>
            <ChevronRight size={16} className="text-gray-200 group-hover:text-[#6FCF97] transition-colors" />
          </div>
        ))}
      </div>

      <Button className="w-full mt-6 rounded-2xl font-bold bg-[#6FCF97] hover:bg-[#5EBE86] text-white h-12 shadow-sm text-sm tracking-wide">
        Start Workout
      </Button>
    </div>
  );
}

// ─── Main Explore Component ───────────────────────────────────────────────────

export default function Explore() {
  const [view, setView]             = useState<View>("home");
  const [selectedExCat, setSelectedExCat] = useState<(typeof EXERCISE_CATEGORIES)[number] | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResult, setSearchResult] = useState<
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

  const clearSearch = () => {
    setSearchQuery("");
    setSearchResult(null);
  };

  const handleSelectExerciseCat = (cat: (typeof EXERCISE_CATEGORIES)[number]) => {
    setSelectedExCat(cat);
    setView("exercise-detail");
  };

  // ── Sub-views ──
  if (view === "diets") {
    return (
      <div className="p-6 pb-24">
        <DietsView onBack={() => setView("home")} />
      </div>
    );
  }

  if (view === "exercises") {
    return (
      <div className="p-6 pb-24">
        <ExercisesView
          onBack={() => setView("home")}
          onSelect={handleSelectExerciseCat}
        />
      </div>
    );
  }

  if (view === "exercise-detail" && selectedExCat) {
    return (
      <div className="p-6 pb-24">
        <ExerciseDetailView
          category={selectedExCat}
          onBack={() => setView("exercises")}
        />
      </div>
    );
  }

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
            data-testid="input-food-search"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute right-4 text-gray-300 hover:text-gray-500 transition-colors"
              aria-label="Clear search"
            >
              <X size={17} />
            </button>
          )}
        </div>
        {/* Hint chips */}
        {!searchResult && !searchQuery && (
          <div className="flex gap-2 mt-3 flex-wrap">
            {["Apple", "Salmon", "Oats", "Avocado", "Egg"].map((hint) => (
              <button
                key={hint}
                type="button"
                onClick={() => { setSearchQuery(hint.toLowerCase()); }}
                className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-gray-100 hover:bg-[#6FCF97]/20 hover:text-[#3DA672] text-gray-500 transition-colors"
              >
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
        <Link href="/explore/recipes" data-testid="link-category-recipes">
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
          data-testid="button-category-exercises"
        >
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-400 to-blue-500 flex items-center justify-center text-white shadow-sm group-hover:scale-110 transition-transform flex-shrink-0">
            <Dumbbell size={26} />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-black text-gray-900 leading-tight">Workouts & Exercises</h2>
            <p className="text-xs font-semibold text-indigo-600 mt-0.5">Abs, Legs, Full Body & Upper Body</p>
          </div>
          <ChevronRight size={22} className="text-indigo-300 flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
        </button>

        {/* Dietary Programs */}
        <button
          onClick={() => setView("diets")}
          className="w-full text-left bg-gradient-to-br from-emerald-50 to-green-50 rounded-3xl p-5 border border-emerald-200/50 shadow-sm hover:shadow-md transition-all flex items-center gap-5 group"
          data-testid="button-category-diets"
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
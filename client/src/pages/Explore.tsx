import { useState } from "react";
import { Search, Info, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const DIET_LIBRARY = [
  {
    id: "keto",
    title: "Keto",
    desc: "High fat, extremely low carb diet designed to put the body into ketosis.",
    color: "bg-blue-100 text-blue-800 border-blue-200"
  },
  {
    id: "vegan",
    title: "Vegan",
    desc: "Excludes all animal products including meat, dairy, eggs, and honey.",
    color: "bg-emerald-100 text-emerald-800 border-emerald-200"
  },
  {
    id: "paleo",
    title: "Paleo",
    desc: "Focuses on foods presumed to have been available to paleolithic humans.",
    color: "bg-orange-100 text-orange-800 border-orange-200"
  },
  {
    id: "med",
    title: "Mediterranean",
    desc: "Rich in olive oil, fish, vegetables, and whole grains.",
    color: "bg-cyan-100 text-cyan-800 border-cyan-200"
  }
];

const FOOD_DATABASE: Record<string, any> = {
  apple: { name: "Apple", serving: "1 medium (182g)", kcal: 95, p: "0.5g", c: "25g", f: "0.3g", fiber: "4.4g" },
  chicken: { name: "Chicken Breast", serving: "4 oz (113g)", kcal: 186, p: "35g", c: "0g", f: "4g", fiber: "0g" },
};

export default function Explore() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFood, setSelectedFood] = useState<any | null>(null);
  const [selectedDiet, setSelectedDiet] = useState<string | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.toLowerCase().trim();
    if (FOOD_DATABASE[query]) {
      setSelectedFood(FOOD_DATABASE[query]);
    } else if (query !== "") {
      setSelectedFood({ name: query, notFound: true });
    }
  };

  return (
    <div className="p-6 pb-24">
      <h1 className="text-3xl font-bold tracking-tight mb-6 mt-2">Diet & Food</h1>
      
      {/* Search Bar */}
      <form onSubmit={handleSearch} className="mb-8 relative">
        <div className="relative flex items-center">
          <Search className="absolute left-4 text-muted-foreground" size={20} />
          <input 
            type="text" 
            placeholder="Search food (e.g., Apple, Chicken)..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-border/50 rounded-[1.5rem] py-4 pl-12 pr-4 text-sm font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-[#6FCF97] transition-all"
            data-testid="input-food-search"
          />
          {searchQuery && (
            <button 
              type="button" 
              onClick={() => { setSearchQuery(""); setSelectedFood(null); }}
              className="absolute right-4 text-muted-foreground hover:text-foreground"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </form>

      {/* Search Result Card */}
      {selectedFood && (
        <div className="mb-10 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="bg-white rounded-[2rem] p-6 shadow-md border border-[#6FCF97]/30 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#6FCF97]/10 rounded-bl-full -mr-8 -mt-8" />
            
            {selectedFood.notFound ? (
              <div className="text-center py-4">
                <p className="font-bold text-lg mb-2">Food not found</p>
                <p className="text-sm text-muted-foreground">We couldn't find "{selectedFood.name}" in our database yet.</p>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-start mb-6 relative z-10">
                  <div>
                    <h3 className="text-2xl font-bold text-foreground mb-1">{selectedFood.name}</h3>
                    <p className="text-sm font-medium text-muted-foreground">{selectedFood.serving}</p>
                  </div>
                  <div className="bg-[#6FCF97]/20 text-[#5EBE86] px-3 py-1 rounded-xl text-sm font-bold">
                    {selectedFood.kcal} kcal
                  </div>
                </div>
                
                <div className="grid grid-cols-4 gap-2 relative z-10">
                  <div className="bg-neutral-50 rounded-2xl p-3 text-center border border-neutral-100">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Protein</p>
                    <p className="font-bold">{selectedFood.p}</p>
                  </div>
                  <div className="bg-neutral-50 rounded-2xl p-3 text-center border border-neutral-100">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Carbs</p>
                    <p className="font-bold">{selectedFood.c}</p>
                  </div>
                  <div className="bg-neutral-50 rounded-2xl p-3 text-center border border-neutral-100">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Fats</p>
                    <p className="font-bold">{selectedFood.f}</p>
                  </div>
                  <div className="bg-neutral-50 rounded-2xl p-3 text-center border border-neutral-100">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Fiber</p>
                    <p className="font-bold">{selectedFood.fiber}</p>
                  </div>
                </div>
                
                <Button className="w-full mt-6 rounded-xl font-bold bg-[#6FCF97] hover:bg-[#5EBE86] text-white h-12 shadow-sm">
                  Add to Log
                </Button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Diet Library */}
      <div>
        <div className="flex justify-between items-end mb-4 px-1">
          <h2 className="text-xl font-bold">Diet Library</h2>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          {DIET_LIBRARY.map((diet) => (
            <div 
              key={diet.id}
              onClick={() => setSelectedDiet(selectedDiet === diet.id ? null : diet.id)}
              className={`rounded-[1.5rem] p-4 cursor-pointer transition-all border ${diet.color} ${
                selectedDiet === diet.id ? "ring-2 ring-offset-2 ring-current shadow-md" : "hover:scale-[1.02]"
              }`}
              data-testid={`card-diet-${diet.id}`}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg">{diet.title}</h3>
                <Info size={16} className="opacity-50" />
              </div>
              <p className={`text-xs font-medium leading-relaxed ${selectedDiet === diet.id ? "line-clamp-none" : "line-clamp-2"}`}>
                {diet.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

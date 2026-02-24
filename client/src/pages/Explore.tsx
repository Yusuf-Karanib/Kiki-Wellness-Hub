import { useState } from "react";
import { Link } from "wouter";
import { Search, X, Apple, Dumbbell, BookOpen, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const FOOD_DATABASE: Record<string, any> = {
  apple: { name: "Apple", serving: "1 medium (182g)", kcal: 95, p: "0.5g", c: "25g", f: "0.3g", fiber: "4.4g" },
  chicken: { name: "Chicken Breast", serving: "4 oz (113g)", kcal: 186, p: "35g", c: "0g", f: "4g", fiber: "0g" },
};

export default function Explore() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFood, setSelectedFood] = useState<any | null>(null);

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
      <h1 className="text-3xl font-bold tracking-tight mb-6 mt-2">Explore</h1>
      
      {/* Search Bar */}
      <form onSubmit={handleSearch} className="mb-8 relative">
        <div className="relative flex items-center">
          <Search className="absolute left-4 text-muted-foreground" size={20} />
          <input 
            type="text" 
            placeholder="Search food macros (e.g., Apple, Chicken)..." 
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

      {/* Category Hub */}
      <div className="space-y-4">
        <Link href="/explore/recipes" data-testid="link-category-recipes">
          <div className="bg-gradient-to-br from-orange-100 to-orange-50 rounded-[2rem] p-6 shadow-sm border border-orange-200/50 flex items-center justify-between group cursor-pointer hover:shadow-md transition-all">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-orange-500 shadow-sm group-hover:scale-110 transition-transform">
                <Apple size={28} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground mb-1">Nutrition & Recipes</h2>
                <p className="text-sm font-medium text-orange-700">Healthy meals & meal prep</p>
              </div>
            </div>
            <ChevronRight className="text-orange-400" size={24} />
          </div>
        </Link>

        <Link href="/explore/exercises" data-testid="link-category-exercises">
          <div className="bg-gradient-to-br from-blue-100 to-blue-50 rounded-[2rem] p-6 shadow-sm border border-blue-200/50 flex items-center justify-between group cursor-pointer hover:shadow-md transition-all">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-blue-500 shadow-sm group-hover:scale-110 transition-transform">
                <Dumbbell size={28} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground mb-1">Workouts & Exercises</h2>
                <p className="text-sm font-medium text-blue-700">Targeted routines & guides</p>
              </div>
            </div>
            <ChevronRight className="text-blue-400" size={24} />
          </div>
        </Link>

        <Link href="/explore/diets" data-testid="link-category-diets">
          <div className="bg-gradient-to-br from-emerald-100 to-emerald-50 rounded-[2rem] p-6 shadow-sm border border-emerald-200/50 flex items-center justify-between group cursor-pointer hover:shadow-md transition-all">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-emerald-500 shadow-sm group-hover:scale-110 transition-transform">
                <BookOpen size={28} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground mb-1">Dietary Programs</h2>
                <p className="text-sm font-medium text-emerald-700">Keto, Vegan, Paleo & more</p>
              </div>
            </div>
            <ChevronRight className="text-emerald-400" size={24} />
          </div>
        </Link>
      </div>
    </div>
  );
}

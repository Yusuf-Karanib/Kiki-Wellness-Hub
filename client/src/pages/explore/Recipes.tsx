import { Link } from "wouter";
import { ChevronLeft, Search, Clock, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import recipeImg from "@/assets/images/recipe1.jpg";

export default function Recipes() {
  const RECIPES = [
    { id: 1, title: "Avocado Super Toast", category: "Breakfast", kcal: 350, time: "15 min", img: recipeImg },
    { id: 2, title: "Grilled Salmon Bowl", category: "Lunch", kcal: 450, time: "25 min", img: recipeImg },
    { id: 3, title: "Berry Protein Smoothie", category: "Snack", kcal: 220, time: "5 min", img: recipeImg },
  ];

  return (
    <div className="flex flex-col min-h-full pb-24 bg-neutral-50/50">
      <div className="px-6 pt-6 pb-4 sticky top-0 bg-background/90 backdrop-blur-md z-10 border-b border-border/50">
        <div className="flex items-center gap-4 mb-4">
          <Link href="/explore">
            <Button variant="ghost" size="icon" className="rounded-full bg-white border border-border/50 hover:bg-neutral-100" data-testid="button-back-explore">
              <ChevronLeft size={24} />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Recipes</h1>
        </div>
        
        <div className="relative flex items-center">
          <Search className="absolute left-4 text-muted-foreground" size={20} />
          <input 
            type="text" 
            placeholder="Search healthy meals..." 
            className="w-full bg-white border border-border/50 rounded-full py-3 pl-12 pr-4 text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-[#6FCF97] transition-all"
            data-testid="input-recipe-search"
          />
        </div>
      </div>

      <div className="p-6 space-y-5">
        {RECIPES.map((recipe) => (
          <div key={recipe.id} className="bg-white rounded-[1.5rem] overflow-hidden shadow-sm border border-border/50 flex group cursor-pointer hover:shadow-md transition-all" data-testid={`card-recipe-${recipe.id}`}>
            <div className="w-1/3 min-w-[120px] relative overflow-hidden">
              <img src={recipe.img} alt={recipe.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute top-2 left-2 bg-white/90 backdrop-blur px-2 py-1 rounded-md text-[10px] font-bold text-foreground shadow-sm">
                {recipe.category}
              </div>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-center">
              <h3 className="font-bold text-lg leading-tight mb-2">{recipe.title}</h3>
              <div className="flex items-center gap-4 text-xs font-bold text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Flame size={14} className="text-orange-400" /> {recipe.kcal} kcal
                </div>
                <div className="flex items-center gap-1">
                  <Clock size={14} className="text-blue-400" /> {recipe.time}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

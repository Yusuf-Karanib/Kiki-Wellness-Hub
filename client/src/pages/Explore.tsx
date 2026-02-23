import recipeImg from "@/assets/images/recipe1.jpg";
import exerciseImg from "@/assets/images/exercise1.jpg";

export default function Explore() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold tracking-tight mb-8 mt-4">Explore</h1>
      
      <div className="mb-10">
        <div className="flex justify-between items-end mb-4 px-1">
          <h2 className="text-xl font-bold">Featured Recipe</h2>
          <span className="text-sm text-primary font-bold hover:underline cursor-pointer">View all</span>
        </div>
        
        <div className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-border/50 group cursor-pointer" data-testid="card-recipe-1">
          <div className="h-56 overflow-hidden relative">
            <img 
              src={recipeImg} 
              alt="Healthy Avocado Toast" 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold text-foreground shadow-sm">
              Breakfast
            </div>
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <h3 className="font-bold text-xl mb-1">Avocado Super Toast</h3>
              <p className="text-white/80 font-medium text-sm">350 kcal • 15 min prep</p>
            </div>
          </div>
          <div className="p-5 flex gap-2">
            <span className="bg-primary/10 text-primary text-xs font-bold px-3 py-1.5 rounded-xl">High Protein</span>
            <span className="bg-neutral-100 text-foreground text-xs font-bold px-3 py-1.5 rounded-xl">Vegan</span>
          </div>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-end mb-4 px-1">
          <h2 className="text-xl font-bold">Today's Workout</h2>
          <span className="text-sm text-primary font-bold hover:underline cursor-pointer">View all</span>
        </div>
        
        <div className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-border/50 group cursor-pointer" data-testid="card-workout-1">
          <div className="h-56 overflow-hidden relative">
            <img 
              src={exerciseImg} 
              alt="Outdoor Yoga" 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold text-foreground shadow-sm">
              Flexibility
            </div>
          </div>
          <div className="p-5">
            <h3 className="font-bold text-lg mb-1">Morning Flow Yoga</h3>
            <p className="text-muted-foreground font-medium text-sm mb-4">Beginner • 20 mins</p>
            <div className="w-full bg-neutral-100 rounded-full h-2.5 mb-2 overflow-hidden shadow-inner">
              <div className="bg-primary w-1/3 h-full rounded-full relative">
                 <div className="absolute inset-0 bg-white/20 w-full" />
              </div>
            </div>
            <p className="text-xs font-bold text-muted-foreground text-right">33% completed</p>
          </div>
        </div>
      </div>
    </div>
  );
}

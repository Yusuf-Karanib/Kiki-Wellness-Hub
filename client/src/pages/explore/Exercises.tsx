import { Link } from "wouter";
import { ChevronLeft, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import exerciseImg from "@/assets/images/exercise1.jpg";

export default function Exercises() {
  const EXERCISES = [
    { id: 1, title: "Bulgarian Split Squat", target: "Legs", difficulty: "Intermediate", img: exerciseImg },
    { id: 2, title: "Plank Variations", target: "Abs", difficulty: "All Levels", img: exerciseImg },
    { id: 3, title: "Dumbbell Curls", target: "Arms", difficulty: "Beginner", img: exerciseImg },
  ];

  return (
    <div className="flex flex-col min-h-full pb-24 bg-neutral-50/50">
      <div className="px-6 pt-6 pb-2 sticky top-0 bg-background/90 backdrop-blur-md z-10">
        <div className="flex items-center gap-4 mb-4">
          <Link href="/explore">
            <Button variant="ghost" size="icon" className="rounded-full bg-white border border-border/50 hover:bg-neutral-100" data-testid="button-back-explore">
              <ChevronLeft size={24} />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Exercises</h1>
        </div>
        
        <div className="flex gap-2 overflow-x-auto pb-4 hide-scrollbar">
          <Button className="rounded-full font-bold px-5 bg-[#6FCF97] hover:bg-[#5EBE86] text-white">All</Button>
          <Button variant="outline" className="rounded-full font-bold px-5 bg-white border-border">Abs</Button>
          <Button variant="outline" className="rounded-full font-bold px-5 bg-white border-border">Legs</Button>
          <Button variant="outline" className="rounded-full font-bold px-5 bg-white border-border">Arms</Button>
        </div>
      </div>

      <div className="p-6 space-y-6 pt-2">
        {EXERCISES.map((ex) => (
          <div key={ex.id} className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-border/50" data-testid={`card-exercise-${ex.id}`}>
            {/* Video Placeholder */}
            <div className="h-48 relative bg-neutral-900 group cursor-pointer overflow-hidden">
              <img src={ex.img} alt={ex.title} className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-14 h-14 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center text-white border border-white/50 group-hover:bg-white/40 transition-colors">
                  <Play size={24} fill="currentColor" className="ml-1" />
                </div>
              </div>
              <div className="absolute top-4 right-4 bg-black/50 backdrop-blur text-white text-[10px] font-bold px-2 py-1 rounded-md">
                0:45
              </div>
            </div>
            <div className="p-5 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-lg mb-1">{ex.title}</h3>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{ex.difficulty}</p>
              </div>
              <span className="bg-[#6FCF97]/10 text-[#5EBE86] text-xs font-bold px-3 py-1.5 rounded-xl">
                {ex.target}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

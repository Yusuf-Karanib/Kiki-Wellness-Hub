import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const progress = 75; // 75%
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="p-6 flex flex-col min-h-full">
      <header className="flex justify-between items-center mb-8 mt-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Good Morning,</h1>
          <p className="text-muted-foreground font-medium">Alex</p>
        </div>
        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-primary font-bold text-lg shadow-sm border border-border/50">
          A
        </div>
      </header>

      <section className="flex-1 flex flex-col items-center justify-center py-8">
        <div className="relative w-64 h-64 flex items-center justify-center">
          {/* Background Circle */}
          <svg className="absolute inset-0 w-full h-full transform -rotate-90">
            <circle
              cx="128"
              cy="128"
              r={radius}
              stroke="currentColor"
              strokeWidth="18"
              fill="transparent"
              className="text-white drop-shadow-sm"
            />
            {/* Progress Circle */}
            <circle
              cx="128"
              cy="128"
              r={radius}
              stroke="currentColor"
              strokeWidth="18"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="text-primary circle-progress drop-shadow-md"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-5xl font-bold tracking-tighter text-foreground mb-1">
              1,420
            </span>
            <span className="text-sm font-bold text-primary uppercase tracking-widest">
              kcal left
            </span>
          </div>
        </div>

        <div className="mt-12 flex gap-4 w-full">
          <div className="flex-1 bg-white rounded-3xl p-5 shadow-sm border border-border/50 text-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Protein</p>
            <p className="text-2xl font-bold">45<span className="text-lg text-muted-foreground">g</span></p>
          </div>
          <div className="flex-1 bg-white rounded-3xl p-5 shadow-sm border border-border/50 text-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Carbs</p>
            <p className="text-2xl font-bold">120<span className="text-lg text-muted-foreground">g</span></p>
          </div>
        </div>
      </section>

      <div className="mt-auto pt-6 flex justify-end">
        <Button 
          data-testid="button-chat"
          size="lg" 
          className="rounded-[1.5rem] w-16 h-16 shadow-xl shadow-primary/30 p-0 hover:scale-105 transition-transform"
        >
          <MessageCircle size={28} />
        </Button>
      </div>
    </div>
  );
}

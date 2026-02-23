import { MessageCircle, Utensils, Dumbbell, Droplet } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const progress = 75; // 75%
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const TIMELINE = [
    { time: "08:00 AM", title: "Ate Avocado Toast", desc: "350 kcal", icon: Utensils, color: "bg-orange-100 text-orange-600" },
    { time: "10:30 AM", title: "5km Run", desc: "Burned 420 kcal", icon: Dumbbell, color: "bg-blue-100 text-blue-600" },
    { time: "01:00 PM", title: "Logged 500ml Water", desc: "Hydration", icon: Droplet, color: "bg-cyan-100 text-cyan-600" },
  ];

  return (
    <div className="p-6 flex flex-col min-h-full pb-24 relative">
      <header className="flex justify-between items-center mb-8 mt-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Good Morning,</h1>
          <p className="text-muted-foreground font-medium">Alex</p>
        </div>
      </header>

      <section className="flex flex-col items-center justify-center py-4 mb-8">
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
              stroke="#6FCF97"
              strokeWidth="18"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="circle-progress drop-shadow-md"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-5xl font-bold tracking-tighter text-foreground mb-1">
              1,420
            </span>
            <span className="text-sm font-bold uppercase tracking-widest text-[#6FCF97]">
              kcal left
            </span>
          </div>
        </div>

        <div className="mt-8 flex gap-4 w-full">
          <div className="flex-1 bg-white rounded-3xl p-5 shadow-sm border border-border/50 text-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-[#6FCF97]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Protein</p>
            <p className="text-2xl font-bold">45<span className="text-lg text-muted-foreground">g</span></p>
          </div>
          <div className="flex-1 bg-white rounded-3xl p-5 shadow-sm border border-border/50 text-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-[#6FCF97]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Carbs</p>
            <p className="text-2xl font-bold">120<span className="text-lg text-muted-foreground">g</span></p>
          </div>
        </div>
      </section>

      <section className="flex-1">
        <h2 className="text-xl font-bold mb-4 px-1">Today's Timeline</h2>
        <div className="bg-white rounded-[2rem] p-5 shadow-sm border border-border/50">
          <div className="space-y-6 relative before:absolute before:inset-0 before:ml-6 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-neutral-200 before:to-transparent">
            {TIMELINE.map((item, i) => (
              <div key={i} className="relative flex items-start gap-4 group" data-testid={`timeline-item-${i}`}>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-sm relative z-10 ${item.color} border-4 border-white`}>
                   <item.icon size={20} />
                </div>
                <div className="flex-1 pt-1.5 pb-2">
                  <p className="text-xs font-bold text-muted-foreground mb-1">{item.time}</p>
                  <h3 className="font-bold text-foreground leading-tight">{item.title}</h3>
                  <p className="text-sm font-medium text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAB */}
      <div className="fixed sm:absolute bottom-[100px] right-6 sm:right-8 z-50">
        <Button 
          data-testid="button-chat"
          size="lg" 
          className="rounded-[1.5rem] w-[60px] h-[60px] shadow-xl shadow-[#6FCF97]/30 p-0 hover:scale-105 transition-transform bg-[#6FCF97] hover:bg-[#5EBE86] text-white border-none"
        >
          <MessageCircle size={28} />
        </Button>
      </div>
    </div>
  );
}

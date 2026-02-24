import { TrendingUp, Award, Calendar, ChevronRight, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Log() {
  return (
    <div className="p-6 pb-24">
      <h1 className="text-3xl font-bold tracking-tight mb-8 mt-2">Master Summary</h1>

      {/* Weight Trend Chart Mockup */}
      <section className="mb-8">
        <div className="flex justify-between items-end mb-4 px-1">
          <div>
            <h2 className="text-xl font-bold">Weight Trend</h2>
            <p className="text-sm font-medium text-muted-foreground">Past 30 days</p>
          </div>
          <div className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1">
            <TrendingUp size={14} className="rotate-180" /> -2.4 kg
          </div>
        </div>
        
        <div className="bg-white rounded-[2rem] p-5 shadow-sm border border-border/50 h-56 relative flex items-end pb-8 pt-10 px-4">
          {/* Mock Line Chart */}
          <svg className="absolute inset-0 w-full h-full p-4" preserveAspectRatio="none" viewBox="0 0 100 100">
            <defs>
              <linearGradient id="gradient" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#6FCF97" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#6FCF97" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path 
              d="M0,80 L20,75 L40,65 L60,70 L80,50 L100,40 L100,100 L0,100 Z" 
              fill="url(#gradient)" 
            />
            <path 
              d="M0,80 L20,75 L40,65 L60,70 L80,50 L100,40" 
              fill="none" 
              stroke="#6FCF97" 
              strokeWidth="3" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
            />
            {/* Data Points */}
            <circle cx="20" cy="75" r="3" fill="#fff" stroke="#6FCF97" strokeWidth="2" />
            <circle cx="40" cy="65" r="3" fill="#fff" stroke="#6FCF97" strokeWidth="2" />
            <circle cx="60" cy="70" r="3" fill="#fff" stroke="#6FCF97" strokeWidth="2" />
            <circle cx="80" cy="50" r="3" fill="#fff" stroke="#6FCF97" strokeWidth="2" />
            <circle cx="100" cy="40" r="3" fill="#fff" stroke="#6FCF97" strokeWidth="2" />
          </svg>
          
          {/* X Axis labels */}
          <div className="absolute bottom-2 left-4 right-4 flex justify-between text-[10px] font-bold text-muted-foreground">
            <span>Week 1</span>
            <span>Week 2</span>
            <span>Week 3</span>
            <span>Now</span>
          </div>
        </div>
      </section>

      {/* Calorie Bar Chart Mockup */}
      <section className="mb-8">
        <div className="flex justify-between items-end mb-4 px-1">
          <div>
            <h2 className="text-xl font-bold">Weekly Calories</h2>
            <p className="text-sm font-medium text-muted-foreground">Avg. 1,840 kcal/day</p>
          </div>
        </div>
        
        <div className="bg-white rounded-[2rem] p-5 shadow-sm border border-border/50 h-56 flex items-end justify-between gap-2 pt-10">
          {[60, 80, 40, 90, 70, 50, 85].map((height, i) => (
            <div key={i} className="flex flex-col items-center flex-1 gap-2 group">
              <div className="w-full bg-neutral-100 rounded-t-xl rounded-b-sm relative flex items-end justify-center h-32 group-hover:bg-neutral-200 transition-colors">
                <div 
                  className={`w-full rounded-t-xl rounded-b-sm transition-all duration-500 ${i === 4 ? 'bg-[#6FCF97]' : 'bg-[#6FCF97]/40'}`} 
                  style={{ height: `${height}%` }}
                />
              </div>
              <span className="text-[10px] font-bold text-muted-foreground">
                {['M','T','W','T','F','S','S'][i]}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Historical Milestones */}
      <section>
        <h2 className="text-xl font-bold mb-4 px-1">Historical Milestones</h2>
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-[#6FCF97]/20 to-transparent rounded-[2rem] p-5 border border-[#6FCF97]/20 flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-[#6FCF97] shrink-0 shadow-sm">
              <Award size={24} />
            </div>
            <div>
              <h3 className="font-bold text-foreground mb-1">Consistency King!</h3>
              <p className="text-sm font-medium text-muted-foreground">You logged your meals 7 days in a row this week.</p>
            </div>
          </div>
          
          <div className="bg-white rounded-[2rem] p-5 shadow-sm border border-border/50 flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center text-orange-500 shrink-0">
              <Flame size={24} />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-foreground mb-1">High Burn Week</h3>
              <p className="text-sm font-medium text-muted-foreground">Last week you burned 2000 kcal more than average.</p>
            </div>
            <ChevronRight className="text-muted-foreground shrink-0 mt-3" size={20} />
          </div>

          <div className="bg-white rounded-[2rem] p-5 shadow-sm border border-border/50 flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 shrink-0">
              <Calendar size={24} />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-foreground mb-1">1 Month Anniversary</h3>
              <p className="text-sm font-medium text-muted-foreground">You joined KIKI exactly one month ago today.</p>
            </div>
            <ChevronRight className="text-muted-foreground shrink-0 mt-3" size={20} />
          </div>
        </div>
      </section>
    </div>
  );
}

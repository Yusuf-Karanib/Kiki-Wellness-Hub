import { Flame, Clock, TrendingDown } from "lucide-react";

const CALENDAR_DAYS = [
  { day: "Mon", date: "12", active: false },
  { day: "Tue", date: "13", active: false },
  { day: "Wed", date: "14", active: true },
  { day: "Thu", date: "15", active: false },
  { day: "Fri", date: "16", active: false },
];

export default function Log() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold tracking-tight mb-6 mt-2">History</h1>
      
      {/* Calendar Strip */}
      <div className="flex justify-between items-center gap-2 mb-8">
        {CALENDAR_DAYS.map((d) => (
          <div 
            key={d.date} 
            data-testid={`calendar-day-${d.date}`}
            className={`flex flex-col items-center justify-center w-14 h-20 rounded-full cursor-pointer transition-all ${
              d.active 
                ? "bg-[#6FCF97] text-white shadow-lg shadow-[#6FCF97]/30 scale-105" 
                : "bg-white text-muted-foreground border border-border/50 hover:bg-neutral-50"
            }`}
          >
            <span className="text-[10px] font-bold uppercase mb-1">{d.day}</span>
            <span className={`text-lg font-bold ${d.active ? "text-white" : "text-foreground"}`}>{d.date}</span>
            {d.active && <div className="w-1 h-1 rounded-full bg-white mt-1 opacity-80" />}
          </div>
        ))}
      </div>

      {/* Daily Summary */}
      <h2 className="text-xl font-bold mb-4 px-1">Daily Summary</h2>
      <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-border/50 mb-8" data-testid="card-daily-summary">
        <div className="grid grid-cols-2 gap-y-6 gap-x-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-500 shrink-0">
              <Flame size={18} />
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase mb-0.5">Calories</p>
              <p className="font-bold text-lg leading-none">2,140</p>
              <p className="text-[10px] font-bold text-muted-foreground mt-1">kcal burned</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-500 shrink-0">
              <Clock size={18} />
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase mb-0.5">Exercise</p>
              <p className="font-bold text-lg leading-none">45</p>
              <p className="text-[10px] font-bold text-muted-foreground mt-1">minutes total</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3 col-span-2 mt-2 pt-4 border-t border-border/50">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-500 shrink-0">
              <TrendingDown size={18} />
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase mb-0.5">Weight Change</p>
              <p className="font-bold text-lg leading-none text-emerald-600">-0.5 kg</p>
              <p className="text-[10px] font-bold text-muted-foreground mt-1">Compared to last week</p>
            </div>
          </div>
        </div>
      </div>

      {/* Body Changes */}
      <div className="flex justify-between items-end mb-4 px-1">
        <h2 className="text-xl font-bold">Body Changes</h2>
        <span className="text-sm font-bold text-[#6FCF97] hover:underline cursor-pointer">View chart</span>
      </div>
      
      <div className="bg-white rounded-[2rem] p-5 shadow-sm border border-border/50 space-y-4" data-testid="card-body-changes">
        <div className="flex justify-between items-center bg-neutral-50/50 p-4 rounded-2xl border border-neutral-100/50">
          <div>
            <p className="text-sm font-bold text-muted-foreground">Current Weight</p>
            <p className="text-2xl font-bold text-foreground">70.2 <span className="text-sm text-muted-foreground">kg</span></p>
          </div>
          <div className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1">
            <TrendingDown size={14} /> 1.2%
          </div>
        </div>
        
        <div className="flex justify-between items-center bg-neutral-50/50 p-4 rounded-2xl border border-neutral-100/50">
          <div>
            <p className="text-sm font-bold text-muted-foreground">Body Fat</p>
            <p className="text-2xl font-bold text-foreground">18.5 <span className="text-sm text-muted-foreground">%</span></p>
          </div>
          <div className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1">
            <TrendingDown size={14} /> 0.5%
          </div>
        </div>
      </div>
    </div>
  );
}

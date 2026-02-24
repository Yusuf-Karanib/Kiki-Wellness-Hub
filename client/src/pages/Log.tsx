import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { TrendingUp, TrendingDown, Award, Calendar, ChevronRight, Flame, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Log() {
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [weight, setWeight] = useState("");
  const [bodyFat, setBodyFat] = useState("");

  const { data: measurements = [] } = useQuery<any[]>({ queryKey: ["/api/measurements"] });

  const addMeasurement = useMutation({
    mutationFn: async (data: any) => { await apiRequest("POST", "/api/measurements", data); },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/measurements"] });
      setShowAdd(false);
      setWeight("");
      setBodyFat("");
    }
  });

  const latest = measurements[0];
  const oldest = measurements[measurements.length - 1];
  const weightChange = latest && oldest && measurements.length > 1 ? (latest.weight - oldest.weight).toFixed(1) : null;

  const chartPoints = [...measurements].reverse().map((m, i, arr) => {
    const maxW = Math.max(...arr.map(x => x.weight));
    const minW = Math.min(...arr.map(x => x.weight));
    const range = maxW - minW || 1;
    const x = (i / Math.max(arr.length - 1, 1)) * 100;
    const y = 90 - ((m.weight - minW) / range) * 70;
    return { x, y };
  });

  const linePath = chartPoints.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const areaPath = linePath ? `${linePath} L100,100 L0,100 Z` : "";

  const weeklyData = [60, 80, 40, 90, 70, 50, 85];

  return (
    <div className="p-6 pb-24">
      <h1 className="text-3xl font-bold tracking-tight mb-8 mt-2">Master Summary</h1>

      {/* Weight Trend */}
      <section className="mb-8">
        <div className="flex justify-between items-end mb-4 px-1">
          <div>
            <h2 className="text-xl font-bold">Weight Trend</h2>
            <p className="text-sm font-medium text-muted-foreground">{measurements.length} entries</p>
          </div>
          {weightChange && (
            <div className={`${Number(weightChange) <= 0 ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"} px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1`}>
              {Number(weightChange) <= 0 ? <TrendingDown size={14} /> : <TrendingUp size={14} />} {weightChange} kg
            </div>
          )}
        </div>
        
        <div className="bg-white rounded-[2rem] p-5 shadow-sm border border-border/50 h-56 relative flex items-end pb-8 pt-10 px-4">
          {chartPoints.length > 1 ? (
            <svg className="absolute inset-0 w-full h-full p-4" preserveAspectRatio="none" viewBox="0 0 100 100">
              <defs>
                <linearGradient id="gradient" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#6FCF97" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#6FCF97" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={areaPath} fill="url(#gradient)" />
              <path d={linePath} fill="none" stroke="#6FCF97" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              {chartPoints.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r="3" fill="#fff" stroke="#6FCF97" strokeWidth="2" />
              ))}
            </svg>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-muted-foreground text-sm font-medium">Add weight entries to see your trend</p>
            </div>
          )}
        </div>

        <div className="mt-3 flex justify-end">
          <Button size="sm" variant="outline" className="rounded-full bg-white border-border/50" onClick={() => setShowAdd(true)} data-testid="button-add-measurement">
            <Plus size={16} className="mr-1" /> Log Weight
          </Button>
        </div>

        {showAdd && (
          <div className="bg-white rounded-[2rem] p-5 shadow-md border border-[#6FCF97]/30 mt-3 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold">Log Measurement</h3>
              <button onClick={() => setShowAdd(false)} className="text-muted-foreground"><X size={18} /></button>
            </div>
            <div className="flex gap-3 mb-4">
              <input type="number" step="0.1" placeholder="Weight (kg)" value={weight} onChange={e => setWeight(e.target.value)} className="flex-1 bg-neutral-50 border border-border rounded-xl py-3 px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#6FCF97]" data-testid="input-weight" />
              <input type="number" step="0.1" placeholder="Body Fat %" value={bodyFat} onChange={e => setBodyFat(e.target.value)} className="flex-1 bg-neutral-50 border border-border rounded-xl py-3 px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#6FCF97]" data-testid="input-bodyfat" />
            </div>
            <Button className="w-full rounded-xl font-bold bg-[#6FCF97] hover:bg-[#5EBE86] text-white h-12" onClick={() => {
              if (weight) {
                addMeasurement.mutate({ weight: Number(weight), bodyFat: bodyFat ? Number(bodyFat) : null, date: new Date().toISOString().slice(0, 10) });
              }
            }} disabled={addMeasurement.isPending} data-testid="button-submit-measurement">
              {addMeasurement.isPending ? "Saving..." : "Save"}
            </Button>
          </div>
        )}
      </section>

      {/* Weekly Calories - kept as illustrative */}
      <section className="mb-8">
        <div className="flex justify-between items-end mb-4 px-1">
          <div>
            <h2 className="text-xl font-bold">Weekly Calories</h2>
            <p className="text-sm font-medium text-muted-foreground">Avg. 1,840 kcal/day</p>
          </div>
        </div>
        <div className="bg-white rounded-[2rem] p-5 shadow-sm border border-border/50 h-56 flex items-end justify-between gap-2 pt-10">
          {weeklyData.map((height, i) => (
            <div key={i} className="flex flex-col items-center flex-1 gap-2 group">
              <div className="w-full bg-neutral-100 rounded-t-xl rounded-b-sm relative flex items-end justify-center h-32 group-hover:bg-neutral-200 transition-colors">
                <div className={`w-full rounded-t-xl rounded-b-sm transition-all duration-500 ${i === 4 ? 'bg-[#6FCF97]' : 'bg-[#6FCF97]/40'}`} style={{ height: `${height}%` }} />
              </div>
              <span className="text-[10px] font-bold text-muted-foreground">{['M','T','W','T','F','S','S'][i]}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Milestones */}
      <section>
        <h2 className="text-xl font-bold mb-4 px-1">Historical Milestones</h2>
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-[#6FCF97]/20 to-transparent rounded-[2rem] p-5 border border-[#6FCF97]/20 flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-[#6FCF97] shrink-0 shadow-sm"><Award size={24} /></div>
            <div>
              <h3 className="font-bold text-foreground mb-1">Consistency King!</h3>
              <p className="text-sm font-medium text-muted-foreground">You logged your meals 7 days in a row this week.</p>
            </div>
          </div>
          <div className="bg-white rounded-[2rem] p-5 shadow-sm border border-border/50 flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center text-orange-500 shrink-0"><Flame size={24} /></div>
            <div className="flex-1">
              <h3 className="font-bold text-foreground mb-1">High Burn Week</h3>
              <p className="text-sm font-medium text-muted-foreground">Last week you burned 2000 kcal more than average.</p>
            </div>
            <ChevronRight className="text-muted-foreground shrink-0 mt-3" size={20} />
          </div>
          <div className="bg-white rounded-[2rem] p-5 shadow-sm border border-border/50 flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 shrink-0"><Calendar size={24} /></div>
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

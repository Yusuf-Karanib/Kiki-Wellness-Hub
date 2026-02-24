import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { MessageCircle, Utensils, Dumbbell, Droplet, Flame, Clock, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export default function Home() {
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [newEntry, setNewEntry] = useState({ type: "food", title: "", calories: "", time: "" });

  const { data: summary } = useQuery<any>({ queryKey: ["/api/summary/" + todayStr()] });
  const { data: activities = [] } = useQuery<any[]>({ queryKey: ["/api/activities/" + todayStr()] });
  const { data: user } = useQuery<any>({ queryKey: ["/api/user"] });

  const addMutation = useMutation({
    mutationFn: async (entry: any) => {
      await apiRequest("POST", "/api/activities", { ...entry, userId: 1, date: todayStr() });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/activities/" + todayStr()] });
      qc.invalidateQueries({ queryKey: ["/api/summary/" + todayStr()] });
      setShowAdd(false);
      setNewEntry({ type: "food", title: "", calories: "", time: "" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => { await apiRequest("DELETE", `/api/activities/${id}`); },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/activities/" + todayStr()] });
      qc.invalidateQueries({ queryKey: ["/api/summary/" + todayStr()] });
    }
  });

  const goal = user?.dailyCalorieGoal || 1900;
  const remaining = summary?.caloriesRemaining ?? goal;
  const progress = Math.max(0, Math.min(100, ((goal - remaining) / goal) * 100));
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const totalProtein = activities.filter((a: any) => a.type === "food").length * 15;
  const totalCarbs = activities.filter((a: any) => a.type === "food").length * 40;

  const iconMap: Record<string, any> = { food: Utensils, exercise: Dumbbell, water: Droplet };
  const colorMap: Record<string, string> = {
    food: "bg-orange-100 text-orange-600",
    exercise: "bg-blue-100 text-blue-600",
    water: "bg-cyan-100 text-cyan-600"
  };

  return (
    <div className="p-6 flex flex-col min-h-full pb-24 relative">
      <header className="flex justify-between items-center mb-6 mt-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Good Morning,</h1>
          <p className="text-muted-foreground font-medium">{user?.name?.split(" ")[0] || "Alex"}</p>
        </div>
      </header>

      <section className="flex flex-col items-center justify-center py-2 mb-6">
        <div className="relative w-56 h-56 flex items-center justify-center">
          <svg className="absolute inset-0 w-full h-full transform -rotate-90">
            <circle cx="112" cy="112" r={radius} stroke="currentColor" strokeWidth="16" fill="transparent" className="text-white drop-shadow-sm" />
            <circle cx="112" cy="112" r={radius} stroke="#6FCF97" strokeWidth="16" fill="transparent" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round" className="circle-progress drop-shadow-md" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-4xl font-bold tracking-tighter text-foreground mb-1" data-testid="text-calories-remaining">
              {remaining.toLocaleString()}
            </span>
            <span className="text-xs font-bold uppercase tracking-widest text-[#6FCF97]">kcal left</span>
          </div>
        </div>

        <div className="mt-6 flex gap-4 w-full">
          <div className="flex-1 bg-white rounded-[2rem] p-4 shadow-sm border border-border/50 text-center">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Protein</p>
            <p className="text-xl font-bold" data-testid="text-protein">{totalProtein}<span className="text-sm text-muted-foreground">g</span></p>
          </div>
          <div className="flex-1 bg-white rounded-[2rem] p-4 shadow-sm border border-border/50 text-center">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Carbs</p>
            <p className="text-xl font-bold" data-testid="text-carbs">{totalCarbs}<span className="text-sm text-muted-foreground">g</span></p>
          </div>
        </div>
      </section>

      {/* Daily Summary */}
      <section className="mb-8">
        <h2 className="text-lg font-bold mb-3 px-1">Daily Summary</h2>
        <div className="bg-white rounded-[2rem] p-5 shadow-sm border border-border/50 grid grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-500 shrink-0"><Flame size={18} /></div>
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase">Burned</p>
              <p className="font-bold text-lg leading-tight" data-testid="text-burned">{summary?.caloriesBurned ?? 0} <span className="text-xs font-medium text-muted-foreground">kcal</span></p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-500 shrink-0"><Clock size={18} /></div>
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase">Exercise</p>
              <p className="font-bold text-lg leading-tight" data-testid="text-exercise">{summary?.exerciseMinutes ?? 0} <span className="text-xs font-medium text-muted-foreground">min</span></p>
            </div>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="flex-1">
        <div className="flex justify-between items-center mb-4 px-1">
          <h2 className="text-lg font-bold">Today's Timeline</h2>
          <Button size="sm" variant="outline" className="rounded-full bg-white border-border/50" onClick={() => setShowAdd(true)} data-testid="button-add-entry">
            <Plus size={16} className="mr-1" /> Add
          </Button>
        </div>

        {/* Add Entry Form */}
        {showAdd && (
          <div className="bg-white rounded-[2rem] p-5 shadow-md border border-[#6FCF97]/30 mb-4 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold">New Entry</h3>
              <button onClick={() => setShowAdd(false)} className="text-muted-foreground"><X size={18} /></button>
            </div>
            <div className="flex gap-2 mb-4">
              {["food", "exercise", "water"].map(t => (
                <button key={t} onClick={() => setNewEntry({ ...newEntry, type: t })} className={`flex-1 py-2 rounded-xl text-xs font-bold capitalize transition-colors ${newEntry.type === t ? "bg-[#6FCF97] text-white" : "bg-neutral-100 text-muted-foreground"}`} data-testid={`button-type-${t}`}>
                  {t}
                </button>
              ))}
            </div>
            <input placeholder="What did you do?" value={newEntry.title} onChange={e => setNewEntry({ ...newEntry, title: e.target.value })} className="w-full bg-neutral-50 border border-border rounded-xl py-3 px-4 text-sm font-medium mb-3 focus:outline-none focus:ring-2 focus:ring-[#6FCF97]" data-testid="input-entry-title" />
            <div className="flex gap-3 mb-4">
              <input type="number" placeholder="Calories" value={newEntry.calories} onChange={e => setNewEntry({ ...newEntry, calories: e.target.value })} className="flex-1 bg-neutral-50 border border-border rounded-xl py-3 px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#6FCF97]" data-testid="input-entry-calories" />
              <input type="time" value={newEntry.time} onChange={e => setNewEntry({ ...newEntry, time: e.target.value })} className="flex-1 bg-neutral-50 border border-border rounded-xl py-3 px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#6FCF97]" data-testid="input-entry-time" />
            </div>
            <Button className="w-full rounded-xl font-bold bg-[#6FCF97] hover:bg-[#5EBE86] text-white h-12" onClick={() => {
              if (newEntry.title && newEntry.time) {
                addMutation.mutate({ type: newEntry.type, title: newEntry.title, calories: Number(newEntry.calories) || 0, time: newEntry.time, description: `${newEntry.calories || 0} kcal` });
              }
            }} disabled={addMutation.isPending} data-testid="button-submit-entry">
              {addMutation.isPending ? "Saving..." : "Save Entry"}
            </Button>
          </div>
        )}

        <div className="bg-white rounded-[2rem] p-5 shadow-sm border border-border/50 max-h-[300px] overflow-y-auto hide-scrollbar">
          {activities.length === 0 ? (
            <p className="text-center text-muted-foreground font-medium py-8">No entries yet today. Tap "Add" to start logging!</p>
          ) : (
            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-6 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-neutral-200 before:to-transparent">
              {activities.map((item: any, i: number) => {
                const Icon = iconMap[item.type] || Utensils;
                const color = colorMap[item.type] || "bg-neutral-100 text-neutral-600";
                return (
                  <div key={item.id} className="relative flex items-start gap-4 group" data-testid={`timeline-item-${i}`}>
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-sm relative z-10 ${color} border-4 border-white`}>
                      <Icon size={20} />
                    </div>
                    <div className="flex-1 pt-1.5 pb-2">
                      <p className="text-xs font-bold text-muted-foreground mb-1">{item.time}</p>
                      <h3 className="font-bold text-foreground leading-tight">{item.title}</h3>
                      <p className="text-sm font-medium text-muted-foreground">{item.description}</p>
                    </div>
                    <button onClick={() => deleteMutation.mutate(item.id)} className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-red-500 pt-3" data-testid={`button-delete-${item.id}`}>
                      <X size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* FAB */}
      <div className="fixed sm:absolute bottom-[100px] right-6 sm:right-8 z-50">
        <Button data-testid="button-chat" size="lg" className="rounded-[1.5rem] w-[60px] h-[60px] shadow-xl shadow-[#6FCF97]/30 p-0 hover:scale-105 transition-transform bg-[#6FCF97] hover:bg-[#5EBE86] text-white border-none">
          <MessageCircle size={28} />
        </Button>
      </div>
    </div>
  );
}

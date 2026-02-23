import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function Log() {
  const [weight, setWeight] = useState("70");
  const [height, setHeight] = useState("175");

  const bmi = (Number(weight) / Math.pow(Number(height) / 100, 2)).toFixed(1);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold tracking-tight mb-8 mt-4">Body Log</h1>
      
      <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-border/50 mb-8">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
          </div>
          BMI Calculator
        </h2>
        
        <div className="space-y-6 mb-8">
          <div>
            <label className="block text-sm font-bold text-muted-foreground mb-2 ml-1">
              Weight (kg)
            </label>
            <div className="relative">
              <input
                data-testid="input-weight"
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full bg-neutral-50/50 border border-border rounded-2xl py-4 px-5 text-xl font-semibold focus:ring-2 focus:ring-primary focus:border-transparent focus:outline-none transition-all shadow-inner"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-bold text-muted-foreground mb-2 ml-1">
              Height (cm)
            </label>
            <div className="relative">
              <input
                data-testid="input-height"
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="w-full bg-neutral-50/50 border border-border rounded-2xl py-4 px-5 text-xl font-semibold focus:ring-2 focus:ring-primary focus:border-transparent focus:outline-none transition-all shadow-inner"
              />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-[1.5rem] p-6 flex flex-col items-center justify-center text-center border border-primary/10 relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/10 rounded-full blur-2xl" />
          <p className="text-sm font-bold text-primary uppercase tracking-widest mb-2 relative z-10">Your BMI</p>
          <p className="text-6xl font-bold text-foreground mb-2 tracking-tighter relative z-10">{isNaN(Number(bmi)) ? "--" : bmi}</p>
          <p className="text-sm font-medium text-muted-foreground relative z-10">
            {Number(bmi) < 18.5 ? "Underweight" : Number(bmi) < 25 ? "Normal weight" : "Overweight"}
          </p>
        </div>
      </div>

      <Button data-testid="button-save-log" className="w-full h-14 rounded-2xl text-lg font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform">
        Save Log Entry
      </Button>
    </div>
  );
}

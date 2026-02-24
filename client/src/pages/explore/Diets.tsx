import { Link } from "wouter";
import { ChevronLeft, Info } from "lucide-react";
import { Button } from "@/components/ui/button";

const DIET_LIBRARY = [
  {
    id: "keto",
    title: "Ketogenic Diet",
    desc: "High fat, extremely low carb diet designed to put the body into a metabolic state called ketosis.",
    benefits: ["Rapid weight loss", "Reduced appetite", "Improved blood sugar control"],
    rules: ["Limit carbs to 20-50g per day", "Increase fat intake to 70-80%", "Moderate protein"],
    color: "bg-blue-100 text-blue-800 border-blue-200"
  },
  {
    id: "vegan",
    title: "Vegan Diet",
    desc: "Excludes all animal products including meat, dairy, eggs, and honey. Focuses entirely on plant-based foods.",
    benefits: ["Lower risk of heart disease", "Increased dietary fiber", "Lower environmental impact"],
    rules: ["No meat or poultry", "No dairy or eggs", "No animal-derived ingredients"],
    color: "bg-emerald-100 text-emerald-800 border-emerald-200"
  },
  {
    id: "paleo",
    title: "Paleo Diet",
    desc: "Focuses on foods presumed to have been available to paleolithic humans.",
    benefits: ["Eliminates processed foods", "Rich in nutrients", "Can improve satiety"],
    rules: ["Eat lean meats and fish", "Lots of fruits and vegetables", "Avoid grains and dairy"],
    color: "bg-orange-100 text-orange-800 border-orange-200"
  }
];

export default function Diets() {
  return (
    <div className="flex flex-col min-h-full pb-24 bg-neutral-50/50">
      <div className="px-6 pt-6 pb-4 sticky top-0 bg-background/90 backdrop-blur-md z-10 border-b border-border/50">
        <div className="flex items-center gap-4">
          <Link href="/explore">
            <Button variant="ghost" size="icon" className="rounded-full bg-white border border-border/50 hover:bg-neutral-100" data-testid="button-back-explore">
              <ChevronLeft size={24} />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Dietary Programs</h1>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {DIET_LIBRARY.map((diet) => (
          <div key={diet.id} className="bg-white rounded-[2rem] p-6 shadow-sm border border-border/50" data-testid={`card-diet-detail-${diet.id}`}>
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-bold text-2xl tracking-tight">{diet.title}</h3>
              <div className={`p-2 rounded-full ${diet.color}`}>
                <Info size={20} />
              </div>
            </div>
            
            <p className="text-sm font-medium text-muted-foreground leading-relaxed mb-6">
              {diet.desc}
            </p>

            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-bold text-foreground uppercase tracking-widest mb-2">Key Benefits</h4>
                <ul className="space-y-1.5">
                  {diet.benefits.map((b, i) => (
                    <li key={i} className="text-sm font-medium flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#6FCF97]" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-bold text-foreground uppercase tracking-widest mb-2 mt-4">Basic Rules</h4>
                <ul className="space-y-1.5">
                  {diet.rules.map((r, i) => (
                    <li key={i} className="text-sm font-medium flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

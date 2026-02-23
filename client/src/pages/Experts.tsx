import expert1 from "@/assets/images/expert1.jpg";
import expert2 from "@/assets/images/expert2.jpg";
import expert3 from "@/assets/images/expert3.jpg";
import { Star, Video, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

const EXPERTS = [
  {
    id: 1,
    name: "Dr. Sarah Jenkins",
    role: "Clinical Nutritionist",
    image: expert1,
    rating: 4.9,
    reviews: 124,
    tags: ["Diet", "Gut Health"]
  },
  {
    id: 2,
    name: "Marcus Chen",
    role: "Performance Coach",
    image: expert2,
    rating: 4.8,
    reviews: 89,
    tags: ["Strength", "Mobility"]
  },
  {
    id: 3,
    name: "Elena Rostova",
    role: "Wellness Therapist",
    image: expert3,
    rating: 5.0,
    reviews: 210,
    tags: ["Mindfulness", "Sleep"]
  }
];

export default function Experts() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold tracking-tight mb-2 mt-2">Experts</h1>
      <p className="text-muted-foreground font-medium mb-8">Book a session with our verified professionals.</p>

      <div className="flex gap-3 overflow-x-auto pb-4 mb-4 -mx-6 px-6 hide-scrollbar">
        <Button variant="default" className="rounded-full shrink-0 font-bold px-6">All Experts</Button>
        <Button variant="outline" className="rounded-full shrink-0 bg-white font-bold px-6 border-border">Nutrition</Button>
        <Button variant="outline" className="rounded-full shrink-0 bg-white font-bold px-6 border-border">Fitness</Button>
        <Button variant="outline" className="rounded-full shrink-0 bg-white font-bold px-6 border-border">Therapy</Button>
      </div>
      
      <div className="space-y-4">
        {EXPERTS.map((expert) => (
          <div key={expert.id} className="bg-white rounded-[2rem] p-5 shadow-sm border border-border/50 flex flex-col gap-5" data-testid={`card-expert-${expert.id}`}>
            <div className="flex gap-5">
              <div className="relative">
                <img 
                  src={expert.image} 
                  alt={expert.name} 
                  className="w-24 h-24 rounded-[1.5rem] object-cover shadow-sm"
                />
                <div className="absolute -bottom-2 -right-2 bg-white rounded-lg p-1 shadow-sm border border-neutral-100">
                   <div className="bg-primary/10 text-primary px-1.5 py-0.5 rounded flex items-center gap-1">
                      <Star size={10} fill="currentColor" />
                      <span className="text-[10px] font-bold">{expert.rating}</span>
                   </div>
                </div>
              </div>
              <div className="flex-1 py-1">
                <h3 className="font-bold text-lg leading-tight mb-1">{expert.name}</h3>
                <p className="text-primary font-bold text-sm mb-3">{expert.role}</p>
                <div className="flex flex-wrap gap-2">
                  {expert.tags.map(tag => (
                    <span key={tag} className="text-[11px] font-bold uppercase tracking-wider bg-neutral-50 border border-neutral-100 px-2 py-1 rounded-lg text-muted-foreground">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-xl h-12 font-bold border-border/60 hover:bg-neutral-50" data-testid={`button-chat-${expert.id}`}>
                <MessageSquare size={18} className="mr-2" /> Chat
              </Button>
              <Button className="flex-1 rounded-xl h-12 font-bold shadow-md shadow-primary/20" data-testid={`button-book-${expert.id}`}>
                <Video size={18} className="mr-2" /> Book
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

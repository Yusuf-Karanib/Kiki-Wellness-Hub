import { Link, useLocation } from "wouter";
import { Home, LineChart, Compass, Users, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/log", label: "Log", icon: LineChart },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/experts", label: "Experts", icon: Users },
  { href: "/store", label: "Store", icon: ShoppingBag },
];

export default function MobileLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex justify-center min-h-[100dvh] bg-neutral-200/50 sm:p-6 lg:p-8">
      <div className="w-full max-w-[420px] bg-background sm:rounded-[2.5rem] sm:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] sm:border-[8px] sm:border-white overflow-hidden relative flex flex-col h-[100dvh] sm:h-[850px] ring-1 ring-black/5">
        <div className="flex-1 overflow-y-auto pb-[90px]">
          {children}
        </div>
        <nav className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-border/50 h-[85px] px-4 pb-2 flex items-center justify-between z-50 rounded-b-[2rem]">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                data-testid={`nav-${item.label.toLowerCase()}`}
                className={cn(
                  "flex flex-col items-center justify-center w-14 h-14 gap-1.5 rounded-2xl transition-all duration-300 relative",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {isActive && (
                  <div className="absolute inset-0 bg-primary/10 rounded-2xl scale-110" />
                )}
                <Icon size={24} strokeWidth={isActive ? 2.5 : 2} className="relative z-10" />
                <span className={cn("text-[10px] font-semibold relative z-10", isActive ? "opacity-100" : "opacity-0 transform translate-y-1 transition-all duration-200")}>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

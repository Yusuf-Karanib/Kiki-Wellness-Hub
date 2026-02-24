import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { ChevronLeft, Moon, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import avatarImg from "@/assets/images/avatar.jpg";

export default function Profile() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const { data: user } = useQuery<any>({ queryKey: ["/api/user"] });

  return (
    <div className="flex flex-col min-h-full pb-6">
      <div className="px-6 pt-6 pb-2">
        <Button 
          variant="ghost" 
          size="icon" 
          className="rounded-full bg-white border border-border/50 hover:bg-neutral-50 mb-6"
          onClick={() => setLocation("/")}
          data-testid="button-back"
        >
          <ChevronLeft size={24} />
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
      </div>

      <div className="flex flex-col items-center py-6 px-6">
        <div className="w-28 h-28 rounded-full overflow-hidden border-[4px] border-white shadow-md mb-4 relative">
           <img src={avatarImg} alt="User Avatar" className="w-full h-full object-cover" />
        </div>
        <h2 className="text-xl font-bold" data-testid="text-user-name">{user?.name || "Alex Johnson"}</h2>
        <p className="text-muted-foreground font-medium mb-6" data-testid="text-user-email">{user?.email || "alex.johnson@example.com"}</p>
        <Button className="w-full max-w-[200px] rounded-full font-bold shadow-sm" data-testid="button-edit-profile">
          Edit Profile
        </Button>
      </div>

      <div className="px-6 mt-4 flex-1">
        <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-4 ml-1">App Settings</h3>
        
        <div className="bg-white rounded-[2rem] p-4 shadow-sm border border-border/50 space-y-2">
          <div className="flex items-center justify-between p-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center text-foreground">
                 <Moon size={20} />
              </div>
              <span className="font-bold">Dark Mode</span>
            </div>
            <Switch data-testid="switch-dark-mode" />
          </div>
          
          <div className="w-full h-[1px] bg-border/50" />
          
          <div className="flex items-center justify-between p-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                 <Bell size={20} />
              </div>
              <span className="font-bold">Push Notifications</span>
            </div>
            <Switch defaultChecked data-testid="switch-notifications" />
          </div>
        </div>
      </div>

      <div className="mt-8 px-6 pb-4 flex justify-center gap-4 text-xs font-bold text-muted-foreground">
        <a href="#" className="hover:text-foreground transition-colors" data-testid="link-privacy">Privacy Policy</a>
        <span>•</span>
        <a href="#" className="hover:text-foreground transition-colors" data-testid="link-terms">Terms of Service</a>
      </div>
    </div>
  );
}

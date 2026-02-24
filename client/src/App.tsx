import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import MobileLayout from "@/components/MobileLayout";
import Home from "@/pages/Home";
import Log from "@/pages/Log";
import Explore from "@/pages/Explore";
import Recipes from "@/pages/explore/Recipes";
import Exercises from "@/pages/explore/Exercises";
import Diets from "@/pages/explore/Diets";
import Experts from "@/pages/Experts";
import Store from "@/pages/Store";
import Profile from "@/pages/Profile";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <MobileLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/log" component={Log} />
        <Route path="/explore" component={Explore} />
        <Route path="/explore/recipes" component={Recipes} />
        <Route path="/explore/exercises" component={Exercises} />
        <Route path="/explore/diets" component={Diets} />
        <Route path="/experts" component={Experts} />
        <Route path="/store" component={Store} />
        <Route path="/profile" component={Profile} />
        <Route component={NotFound} />
      </Switch>
    </MobileLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

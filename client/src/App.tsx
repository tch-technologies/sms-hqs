import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar } from "@/components/Sidebar";

import Dashboard from "@/pages/Dashboard";
import Students from "@/pages/Students";
import StudentDetail from "@/pages/StudentDetail";
import Attendance from "@/pages/Attendance";
import Assessments from "@/pages/Assessments";
import Payments from "@/pages/Payments";
import MasterData from "@/pages/MasterData";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <div className="flex min-h-screen bg-muted/20">
      <Sidebar />
      <main className="flex-1 ml-64 min-h-screen">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/students" component={Students} />
          <Route path="/students/:id" component={StudentDetail} />
          <Route path="/attendance" component={Attendance} />
          <Route path="/assessments" component={Assessments} />
          <Route path="/payments" component={Payments} />
          
          {/* Master Data Routes using same component with param */}
          <Route path="/batches" component={() => <MasterData key="batches" />} />
          <Route path="/programs" component={() => <MasterData key="programs" />} />
          <Route path="/cities" component={() => <MasterData key="cities" />} />
          
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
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

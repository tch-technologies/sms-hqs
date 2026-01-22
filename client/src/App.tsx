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
import MasterData from "@/pages/MasterData";
import NotFound from "@/pages/not-found";

// Placeholder components for routes not fully implemented in this generation
const Payments = () => <div className="p-8"><h1 className="text-3xl font-bold">Payments</h1><p className="mt-4">Payment module coming soon.</p></div>;
const Assessments = () => <div className="p-8"><h1 className="text-3xl font-bold">Assessments</h1><p className="mt-4">Assessment module coming soon.</p></div>;

function Router() {
  return (
    <div className="flex min-h-screen bg-muted/20">
      <Sidebar />
      <main className="flex-1 ml-64">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/students" component={Students} />
          <Route path="/students/:id" component={StudentDetail} />
          <Route path="/attendance" component={Attendance} />
          <Route path="/payments" component={Payments} />
          <Route path="/assessments" component={Assessments} />
          
          {/* Master Data Routes */}
          <Route path="/batches" component={MasterData} />
          <Route path="/programs" component={MasterData} />
          <Route path="/cities" component={MasterData} />
          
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

import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Users, 
  CalendarCheck, 
  GraduationCap, 
  CreditCard, 
  Settings, 
  BookOpen, 
  MapPin, 
  School 
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard, group: 'Overview' },
  { name: 'Students', href: '/students', icon: Users, group: 'People' },
  { name: 'Attendance', href: '/attendance', icon: CalendarCheck, group: 'Academic' },
  { name: 'Assessments', href: '/assessments', icon: GraduationCap, group: 'Academic' },
  { name: 'Payments', href: '/payments', icon: CreditCard, group: 'Financials' },
  { name: 'Batches', href: '/batches', icon: School, group: 'Settings' },
  { name: 'Programs', href: '/programs', icon: BookOpen, group: 'Settings' },
  { name: 'Cities', href: '/cities', icon: MapPin, group: 'Settings' },
];

export function Sidebar() {
  const [location] = useLocation();

  // Group navigation items
  const groupedNav = navigation.reduce((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {} as Record<string, typeof navigation>);

  return (
    <div className="fixed inset-y-0 left-0 w-64 bg-card border-r border-border/50 shadow-sm flex flex-col z-20">
      <div className="h-16 flex items-center px-6 border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
        <School className="w-8 h-8 text-primary mr-3" />
        <span className="text-xl font-display font-bold text-foreground">EduManager</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-8">
        {Object.entries(groupedNav).map(([group, items]) => (
          <div key={group}>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">
              {group}
            </h3>
            <div className="space-y-1">
              {items.map((item) => {
                const isActive = location === item.href || (item.href !== '/' && location.startsWith(item.href));
                return (
                  <Link key={item.name} href={item.href}>
                    <div className={cn(
                      "flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer group",
                      isActive 
                        ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    )}>
                      <item.icon className={cn(
                        "w-5 h-5 mr-3 transition-colors",
                        isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-primary"
                      )} />
                      {item.name}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-border/50">
        <div className="flex items-center p-3 rounded-xl bg-secondary/50 border border-border/50">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
            AD
          </div>
          <div className="ml-3">
            <p className="text-sm font-semibold text-foreground">Admin User</p>
            <p className="text-xs text-muted-foreground">admin@edu.com</p>
          </div>
        </div>
      </div>
    </div>
  );
}

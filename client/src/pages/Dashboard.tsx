import { useDashboardStats } from "@/hooks/use-operations";
import { StatCard } from "@/components/StatCard";
import { Users, UserCheck, DollarSign, CalendarCheck } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const { data: stats, isLoading } = useDashboardStats();

  const chartData = [
    { name: 'Mon', attendance: 85 },
    { name: 'Tue', attendance: 88 },
    { name: 'Wed', attendance: 92 },
    { name: 'Thu', attendance: 82 },
    { name: 'Fri', attendance: 89 },
  ];

  if (isLoading) {
    return <div className="p-8 animate-pulse space-y-4">
      <div className="h-8 bg-muted rounded w-1/4"></div>
      <div className="grid grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="h-32 bg-muted rounded-xl"></div>)}
      </div>
    </div>;
  }

  return (
    <div className="p-8 space-y-8 animate-in">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Welcome back to EduManager overview.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Students"
          value={stats?.totalStudents || 0}
          icon={Users}
          description="Enrolled across all batches"
        />
        <StatCard
          title="Active Students"
          value={stats?.activeStudents || 0}
          icon={UserCheck}
          description="Currently attending classes"
        />
        <StatCard
          title="Total Revenue"
          value={`$${stats?.totalRevenue.toLocaleString()}`}
          icon={DollarSign}
          description="Total fees collected"
        />
        <StatCard
          title="Avg. Attendance"
          value={`${stats?.averageAttendance}%`}
          icon={CalendarCheck}
          description="Average across all batches"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4 bg-card rounded-xl border border-border/50 shadow-sm p-6">
          <h3 className="font-semibold mb-4">Weekly Attendance Trends</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                <Tooltip 
                  cursor={{fill: 'transparent'}}
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} 
                />
                <Bar dataKey="attendance" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-3 bg-gradient-to-br from-primary to-primary/80 rounded-xl shadow-lg p-6 text-primary-foreground relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="font-bold text-2xl mb-2">Quick Actions</h3>
            <p className="text-primary-foreground/80 mb-6">Manage your institute efficiently.</p>
            
            <div className="space-y-3">
              <button className="w-full bg-white/10 hover:bg-white/20 text-white p-3 rounded-lg text-left transition-colors flex items-center">
                <Users className="w-5 h-5 mr-3" />
                Add New Student
              </button>
              <button className="w-full bg-white/10 hover:bg-white/20 text-white p-3 rounded-lg text-left transition-colors flex items-center">
                <CalendarCheck className="w-5 h-5 mr-3" />
                Mark Today's Attendance
              </button>
            </div>
          </div>
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        </div>
      </div>
    </div>
  );
}

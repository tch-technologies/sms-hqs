import { useStudent } from "@/hooks/use-students";
import { useRoute } from "wouter";
import { Loader2, Mail, Phone, Calendar, BookOpen, Clock, AlertCircle } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function StudentDetail() {
  const [match, params] = useRoute("/students/:id");
  const id = params ? parseInt(params.id) : 0;
  
  const { data: student, isLoading } = useStudent(id);

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin" /></div>;
  if (!student) return <div className="p-12 text-center">Student not found</div>;

  const totalAttendance = student.attendance.length;
  const presentCount = student.attendance.filter(a => a.present).length;
  const attendancePercentage = totalAttendance ? Math.round((presentCount / totalAttendance) * 100) : 0;

  const totalPaid = student.payments.reduce((sum, p) => sum + Number(p.amount), 0);
  const feeAgreed = Number(student.totalFeeAgreed);
  const pendingFee = feeAgreed - totalPaid;

  return (
    <div className="p-8 space-y-8 animate-in max-w-6xl mx-auto">
      {/* Header Profile */}
      <div className="flex flex-col md:flex-row gap-6 items-start md:items-center bg-card p-6 rounded-2xl border shadow-sm">
        <Avatar className="w-24 h-24 border-4 border-muted">
          <AvatarFallback className="text-3xl bg-primary/10 text-primary font-display">
            {student.firstName[0]}{student.lastName[0]}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">{student.firstName} {student.lastName}</h1>
            <Badge variant={student.status === 'active' ? 'default' : 'secondary'}>
              {student.status}
            </Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4" /> {student.email}
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4" /> {student.phone || "No phone"}
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> {student.program?.name}
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" /> Batch: {student.batch?.name}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Fee Status Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Fee Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Total Agreed</span>
                <span className="font-bold text-lg">${feeAgreed.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-green-600">
                <span className="text-muted-foreground">Paid</span>
                <span className="font-bold">+ ${totalPaid.toLocaleString()}</span>
              </div>
              <div className="h-px bg-border" />
              <div className="flex justify-between items-center text-red-500">
                <span>Pending</span>
                <span className="font-bold text-xl">${pendingFee.toLocaleString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Attendance Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Attendance Overview</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center pt-2">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full" viewBox="0 0 36 36">
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#eee"
                  strokeWidth="3"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="hsl(var(--primary))"
                  strokeWidth="3"
                  strokeDasharray={`${attendancePercentage}, 100`}
                  className="animate-[spin_1s_ease-out_reverse]"
                />
              </svg>
              <span className="absolute text-2xl font-bold">{attendancePercentage}%</span>
            </div>
            <div className="flex gap-6 mt-4 text-sm">
              <div className="text-center">
                <div className="font-bold text-primary">{presentCount}</div>
                <div className="text-muted-foreground">Present</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-destructive">{totalAttendance - presentCount}</div>
                <div className="text-muted-foreground">Absent</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs / Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Payments History */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold">Payment History</h3>
          <div className="bg-card rounded-xl border overflow-hidden">
            {student.payments.length === 0 ? (
              <p className="p-6 text-center text-muted-foreground">No payments recorded</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-muted/50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-left">Method</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {student.payments.map(p => (
                    <tr key={p.id}>
                      <td className="px-4 py-3">{new Date(p.paymentDate).toLocaleDateString()}</td>
                      <td className="px-4 py-3 capitalize">{p.paymentMethod}</td>
                      <td className="px-4 py-3 text-right font-medium">${Number(p.amount).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Assessment Results */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold">Assessment Results</h3>
          <div className="bg-card rounded-xl border overflow-hidden">
            {student.assessmentResults.length === 0 ? (
              <p className="p-6 text-center text-muted-foreground">No assessments recorded</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-muted/50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left">Assessment</th>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-right">Marks</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {student.assessmentResults.map(r => (
                    <tr key={r.id}>
                      <td className="px-4 py-3 font-medium">{r.assessment.title}</td>
                      <td className="px-4 py-3">{new Date(r.assessment.date).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-right">
                        <span className="font-bold">{r.marks}</span> / {r.assessment.maxMarks}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useRoute } from "wouter";
import { useStudent } from "@/hooks/use-students";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  User, Mail, Phone, MapPin, Calendar, BookOpen, 
  CreditCard, CheckCircle2, XCircle, Loader2 
} from "lucide-react";
import { format } from "date-fns";

export default function StudentDetail() {
  const [, params] = useRoute("/students/:id");
  const id = params ? parseInt(params.id) : 0;
  const { data: student, isLoading } = useStudent(id);

  if (isLoading) {
    return <div className="h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!student) {
    return <div className="p-8">Student not found</div>;
  }

  const totalPaid = student.payments.reduce((sum, p) => sum + Number(p.amount), 0);
  const balance = Number(student.totalFeeAgreed) - totalPaid;

  return (
    <div className="p-8 space-y-6 animate-in">
      {/* Header Profile */}
      <div className="flex flex-col md:flex-row gap-6 items-start">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-3xl font-bold text-white shadow-lg">
          {student.firstName[0]}{student.lastName[0]}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-display font-bold">{student.firstName} {student.lastName}</h1>
            <Badge variant={student.status === 'active' ? 'default' : 'secondary'} className="uppercase">
              {student.status}
            </Badge>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4" /> {student.email}
            </div>
            {student.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4" /> {student.phone}
              </div>
            )}
            {student.city && (
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" /> {student.city.name}, {student.city.state}
              </div>
            )}
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" /> Joined {format(new Date(student.joinDate), "PPP")}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">Edit Profile</Button>
          <Button>Contact Student</Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-background border border-border/50 p-1 rounded-xl">
          <TabsTrigger value="overview" className="rounded-lg">Overview</TabsTrigger>
          <TabsTrigger value="attendance" className="rounded-lg">Attendance</TabsTrigger>
          <TabsTrigger value="academics" className="rounded-lg">Academics</TabsTrigger>
          <TabsTrigger value="fees" className="rounded-lg">Fees & Ledger</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><BookOpen className="w-4 h-4" /> Course Details</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Program</span>
                  <span className="font-medium">{student.program.name}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Duration</span>
                  <span className="font-medium">{student.program.duration}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Current Batch</span>
                  <span className="font-medium">{student.batch.name}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><CreditCard className="w-4 h-4" /> Fee Summary</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Total Fee</span>
                  <span className="font-bold">${Number(student.totalFeeAgreed).toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Paid Amount</span>
                  <span className="font-bold text-green-600">${totalPaid.toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Balance Due</span>
                  <span className="font-bold text-red-500">${balance.toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="attendance">
          <Card>
            <CardHeader><CardTitle>Attendance History</CardTitle></CardHeader>
            <CardContent>
              {student.attendance.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">No attendance records yet.</div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {student.attendance.map(record => (
                    <div key={record.id} className={`p-3 rounded-lg border flex flex-col items-center ${record.present ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                      <span className="text-xs text-muted-foreground mb-1">{format(new Date(record.date), "MMM d")}</span>
                      {record.present ? <CheckCircle2 className="w-5 h-5 text-green-600" /> : <XCircle className="w-5 h-5 text-red-500" />}
                      <span className={`text-xs font-bold mt-1 ${record.present ? 'text-green-700' : 'text-red-700'}`}>
                        {record.present ? 'Present' : 'Absent'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="academics">
          <Card>
            <CardHeader><CardTitle>Assessment Results</CardTitle></CardHeader>
            <CardContent>
              {student.assessmentResults.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">No assessment results found.</div>
              ) : (
                <div className="space-y-4">
                  {student.assessmentResults.map(res => {
                    const percentage = Math.round((res.marks / res.assessment.maxMarks) * 100);
                    return (
                      <div key={res.id} className="flex items-center justify-between p-4 rounded-xl border border-border/60 bg-muted/20">
                        <div>
                          <h4 className="font-semibold">{res.assessment.title}</h4>
                          <p className="text-xs text-muted-foreground">{format(new Date(res.assessment.date), "PPP")}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-bold">
                            {res.marks} <span className="text-sm text-muted-foreground font-normal">/ {res.assessment.maxMarks}</span>
                          </div>
                          <Badge variant={percentage >= 40 ? 'outline' : 'destructive'} className={percentage >= 40 ? 'text-green-600 border-green-200 bg-green-50' : ''}>
                            {percentage}%
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="fees">
          <Card>
            <CardHeader><CardTitle>Payment Ledger</CardTitle></CardHeader>
            <CardContent>
              {student.payments.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">No payments recorded.</div>
              ) : (
                <div className="space-y-0">
                  {student.payments.map(payment => (
                    <div key={payment.id} className="flex items-center justify-between py-4 border-b border-border/50 last:border-0">
                      <div>
                        <p className="font-medium text-sm">Receipt #{payment.id}</p>
                        <p className="text-xs text-muted-foreground">{format(new Date(payment.paymentDate), "PPP")}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-600">+ ${Number(payment.amount).toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground capitalize">{payment.paymentMethod}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

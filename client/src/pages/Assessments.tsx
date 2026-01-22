import { useState } from "react";
import { useBatches } from "@/hooks/use-master-data";
import { useStudents } from "@/hooks/use-students";
import { useAssessments, useCreateAssessment, useRecordAssessmentResult } from "@/hooks/use-operations";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Plus, GraduationCap, BarChart3, Save } from "lucide-react";
import { format } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function Assessments() {
  const [selectedBatchId, setSelectedBatchId] = useState<string>("");
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string>("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newAssessment, setNewAssessment] = useState({ title: "", date: "", maxMarks: 100 });
  
  // Grading state: map studentId -> marks
  const [marks, setMarks] = useState<Record<number, string>>({});

  const { data: batches } = useBatches();
  const { data: assessments } = useAssessments(selectedBatchId ? parseInt(selectedBatchId) : undefined);
  const { data: students } = useStudents(
    selectedBatchId ? { batchId: parseInt(selectedBatchId), status: 'active' } : undefined
  );

  const { mutate: createAssessment } = useCreateAssessment();
  const { mutate: recordResult } = useRecordAssessmentResult();
  const { toast } = useToast();

  const handleCreate = () => {
    if (!selectedBatchId) return;
    createAssessment({
      batchId: parseInt(selectedBatchId),
      title: newAssessment.title,
      date: newAssessment.date,
      maxMarks: Number(newAssessment.maxMarks)
    }, {
      onSuccess: () => {
        setIsCreateOpen(false);
        setNewAssessment({ title: "", date: "", maxMarks: 100 });
        toast({ title: "Assessment created" });
      }
    });
  };

  const handleMarkChange = (studentId: number, value: string) => {
    setMarks(prev => ({ ...prev, [studentId]: value }));
  };

  const saveGrades = async () => {
    if (!selectedAssessmentId) return;
    
    // In real app, promise.all or bulk insert
    Object.entries(marks).forEach(([studentId, mark]) => {
      if (mark === "") return;
      recordResult({
        assessmentId: parseInt(selectedAssessmentId),
        studentId: parseInt(studentId),
        marks: parseInt(mark)
      });
    });
    
    toast({ title: "Grades saved successfully" });
  };

  const currentAssessment = assessments?.find(a => a.id.toString() === selectedAssessmentId);

  // Mock data for chart - in real app, fetch results
  const performanceData = [
    { range: '0-40%', count: 2 },
    { range: '41-60%', count: 5 },
    { range: '61-80%', count: 12 },
    { range: '81-100%', count: 8 },
  ];

  return (
    <div className="p-8 space-y-6 animate-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Assessments</h1>
          <p className="text-muted-foreground">Manage exams, tests, and grading</p>
        </div>
        <div className="flex gap-2">
          <Select value={selectedBatchId} onValueChange={setSelectedBatchId}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select Batch" />
            </SelectTrigger>
            <SelectContent>
              {batches?.map(b => (
                <SelectItem key={b.id} value={b.id.toString()}>{b.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button disabled={!selectedBatchId} className="bg-primary text-primary-foreground">
                <Plus className="w-4 h-4 mr-2" /> New Assessment
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Assessment</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Title</label>
                  <Input value={newAssessment.title} onChange={e => setNewAssessment({...newAssessment, title: e.target.value})} placeholder="e.g. Mid-term Exam" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Date</label>
                  <Input type="date" value={newAssessment.date} onChange={e => setNewAssessment({...newAssessment, date: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Max Marks</label>
                  <Input type="number" value={newAssessment.maxMarks} onChange={e => setNewAssessment({...newAssessment, maxMarks: parseInt(e.target.value)})} />
                </div>
                <Button onClick={handleCreate} className="w-full">Create</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {!selectedBatchId ? (
        <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed border-border">
          <GraduationCap className="w-12 h-12 mx-auto text-muted-foreground opacity-50 mb-4" />
          <h3 className="text-lg font-medium">Select a batch to manage assessments</h3>
        </div>
      ) : (
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="grading">Grading & Results</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {assessments?.map(a => (
                <Card key={a.id} className="hover:shadow-md transition-shadow cursor-pointer border-border/60">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      {format(new Date(a.date), "MMM d, yyyy")}
                    </CardTitle>
                    <GraduationCap className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold">{a.title}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Max Marks: {a.maxMarks}
                    </p>
                  </CardContent>
                </Card>
              ))}
              {assessments?.length === 0 && (
                <div className="col-span-full p-8 text-center text-muted-foreground">
                  No assessments created yet.
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="grading">
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12 md:col-span-4 space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Select Assessment</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Select value={selectedAssessmentId} onValueChange={setSelectedAssessmentId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose assessment to grade" />
                      </SelectTrigger>
                      <SelectContent>
                        {assessments?.map(a => (
                          <SelectItem key={a.id} value={a.id.toString()}>{a.title}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {currentAssessment && (
                      <div className="mt-6 pt-6 border-t">
                        <h4 className="font-semibold mb-4 flex items-center gap-2">
                          <BarChart3 className="w-4 h-4" /> Class Performance
                        </h4>
                        <div className="h-48">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={performanceData}>
                              <XAxis dataKey="range" fontSize={10} />
                              <YAxis fontSize={10} />
                              <Tooltip />
                              <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="col-span-12 md:col-span-8">
                <Card className="h-full flex flex-col">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Student Grades</CardTitle>
                    <Button size="sm" onClick={saveGrades} disabled={!selectedAssessmentId}>
                      <Save className="w-4 h-4 mr-2" /> Save Grades
                    </Button>
                  </CardHeader>
                  <CardContent className="flex-1 overflow-auto">
                    {!selectedAssessmentId ? (
                      <div className="h-full flex items-center justify-center text-muted-foreground">
                        Select an assessment to start grading
                      </div>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Student</TableHead>
                            <TableHead className="w-[150px]">Marks Obtained</TableHead>
                            <TableHead className="w-[100px]">Percentage</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {students?.map(student => {
                            const mark = marks[student.id] || "";
                            const max = currentAssessment?.maxMarks || 100;
                            const percentage = mark ? Math.round((parseInt(mark) / max) * 100) : 0;
                            
                            return (
                              <TableRow key={student.id}>
                                <TableCell className="font-medium">
                                  {student.firstName} {student.lastName}
                                </TableCell>
                                <TableCell>
                                  <Input 
                                    type="number" 
                                    min="0"
                                    max={max}
                                    value={mark}
                                    onChange={(e) => handleMarkChange(student.id, e.target.value)}
                                    className="h-8"
                                  />
                                </TableCell>
                                <TableCell>
                                  <span className={percentage >= 40 ? "text-green-600 font-bold" : "text-red-500 font-bold"}>
                                    {percentage}%
                                  </span>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

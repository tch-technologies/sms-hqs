import { useState } from "react";
import { useBatches } from "@/hooks/use-master-data";
import { useStudents } from "@/hooks/use-students";
import { useAttendance, useMarkAttendance } from "@/hooks/use-operations";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Calendar, Save, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function Attendance() {
  const [selectedBatchId, setSelectedBatchId] = useState<string>("");
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [attendanceState, setAttendanceState] = useState<Record<number, boolean>>({});

  const { data: batches } = useBatches();
  
  // Fetch students for the selected batch
  const { data: students, isLoading: isLoadingStudents } = useStudents(
    selectedBatchId ? { batchId: parseInt(selectedBatchId), status: 'active' } : undefined
  );

  // Fetch existing attendance for this date/batch
  const { data: existingAttendance } = useAttendance(
    selectedBatchId ? parseInt(selectedBatchId) : 0, 
    date
  );

  const { mutate: markAttendance, isPending: isSaving } = useMarkAttendance();
  const { toast } = useToast();

  // Initialize state when students/existing attendance loads
  // This effect would ideally be handled more robustly in a real app, 
  // but for now we'll derive "marked" status visually from the server data + local overrides.
  
  const getStatus = (studentId: number) => {
    // If we have a local change, use it
    if (attendanceState[studentId] !== undefined) return attendanceState[studentId];
    
    // Otherwise check server data
    const existing = existingAttendance?.find(a => a.studentId === studentId);
    return existing ? existing.present : false; // Default to absent if not found, or maybe null?
  };

  const isAlreadyMarked = (studentId: number) => {
    return existingAttendance?.some(a => a.studentId === studentId);
  };

  const toggleAttendance = (studentId: number, currentStatus: boolean) => {
    setAttendanceState(prev => ({ ...prev, [studentId]: !currentStatus }));
  };

  const markAll = (status: boolean) => {
    if (!students) return;
    const newState: Record<number, boolean> = {};
    students.forEach(s => { newState[s.id] = status; });
    setAttendanceState(newState);
  };

  const saveAttendance = async () => {
    if (!selectedBatchId || !students) return;
    
    let successCount = 0;
    let failCount = 0;

    // In a real app, we'd send bulk update. 
    // Here we have to loop because our API is single-item insert (as per current hooks)
    // We'll just save the *changed* or *new* ones for this demo.
    
    // NOTE: The current backend API `markAttendance` creates a new record. 
    // It might fail with 409 if already exists.
    // A robust backend would support UPSERT or bulk POST.
    // For this UI demo, we will attempt to save one by one and toast the result.

    const promises = students.map(student => {
      const isPresent = getStatus(student.id);
      // Only send if we have a definitive state or override
      // But actually we need to send data for everyone if it's a new day.
      // Let's simple try to mark for everyone in the list.
      
      return markAttendance({
        studentId: student.id,
        batchId: parseInt(selectedBatchId),
        date: date,
        present: isPresent
      }, {
        onSuccess: () => successCount++,
        onError: () => failCount++
      });
    });

    await Promise.allSettled(promises);
    
    if (successCount > 0) {
      toast({ title: `Marked attendance for ${successCount} students.` });
    }
    if (failCount > 0) {
      toast({ title: `Failed to update ${failCount} records (already marked?)`, variant: "destructive" });
    }
    // Clear local state
    setAttendanceState({});
  };

  // Calculate daily stats
  const totalStudents = students?.length || 0;
  const presentCount = students?.reduce((acc, s) => acc + (getStatus(s.id) ? 1 : 0), 0) || 0;
  const percentage = totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0;

  return (
    <div className="p-8 space-y-6 h-[calc(100vh-4rem)] flex flex-col">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Attendance</h1>
          <p className="text-muted-foreground">Track daily student presence</p>
        </div>
        <div className="flex gap-4 items-center">
          <div className="bg-card px-4 py-2 rounded-lg border border-border shadow-sm">
            <span className="text-sm text-muted-foreground mr-2">Presence:</span>
            <span className="text-lg font-bold text-primary">{percentage}%</span>
          </div>
          <Button onClick={saveAttendance} disabled={isSaving || !selectedBatchId} className="bg-primary hover:bg-primary/90">
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Save Attendance
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 flex-1 min-h-0">
        {/* LEFT PANEL: CONTROLS */}
        <div className="col-span-12 md:col-span-3 space-y-4">
          <Card>
            <CardContent className="p-4 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Select Batch</label>
                <Select value={selectedBatchId} onValueChange={setSelectedBatchId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Batch" />
                  </SelectTrigger>
                  <SelectContent>
                    {batches?.map(b => (
                      <SelectItem key={b.id} value={b.id.toString()}>{b.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    type="date" 
                    value={date} 
                    onChange={(e) => setDate(e.target.value)} 
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-border space-y-2">
                <Button variant="outline" className="w-full justify-start text-green-600 hover:text-green-700 hover:bg-green-50" onClick={() => markAll(true)}>
                  <CheckCircle2 className="w-4 h-4 mr-2" /> Mark All Present
                </Button>
                <Button variant="outline" className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => markAll(false)}>
                  <XCircle className="w-4 h-4 mr-2" /> Mark All Absent
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT PANEL: STUDENT LIST */}
        <div className="col-span-12 md:col-span-9 bg-card rounded-xl border border-border shadow-sm overflow-hidden flex flex-col">
          {!selectedBatchId ? (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8">
              <Calendar className="w-12 h-12 mb-4 opacity-20" />
              <p>Select a batch to manage attendance</p>
            </div>
          ) : isLoadingStudents ? (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : students?.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <p>No active students in this batch.</p>
            </div>
          ) : (
            <div className="overflow-y-auto flex-1 p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {students?.map(student => {
                  const isPresent = getStatus(student.id);
                  const isSaved = isAlreadyMarked(student.id);
                  
                  return (
                    <div 
                      key={student.id}
                      onClick={() => toggleAttendance(student.id, isPresent)}
                      className={cn(
                        "p-4 rounded-xl border cursor-pointer transition-all duration-200 flex items-center justify-between group",
                        isPresent 
                          ? "bg-green-50/50 border-green-200 hover:border-green-300" 
                          : "bg-red-50/50 border-red-200 hover:border-red-300"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm",
                          isPresent ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                        )}>
                          {student.firstName[0]}{student.lastName[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-sm">{student.firstName} {student.lastName}</p>
                          <p className="text-xs text-muted-foreground">ID: {student.id}</p>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end gap-1">
                        {isPresent ? (
                          <CheckCircle2 className="w-6 h-6 text-green-500 fill-current" />
                        ) : (
                          <XCircle className="w-6 h-6 text-red-500 fill-current" />
                        )}
                        <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                          {isPresent ? "Present" : "Absent"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

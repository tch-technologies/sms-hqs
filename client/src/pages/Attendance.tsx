import { useState } from "react";
import { useBatches } from "@/hooks/use-master-data";
import { useAttendance, useMarkAttendance } from "@/hooks/use-operations";
import { useStudents } from "@/hooks/use-students";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { CalendarCheck, Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function Attendance() {
  const [selectedBatch, setSelectedBatch] = useState<string>("");
  const [date, setDate] = useState<string>(format(new Date(), "yyyy-MM-dd"));
  const { toast } = useToast();

  const { data: batches } = useBatches();
  
  // Fetch existing attendance for this date to pre-fill
  const { data: existingAttendance, isLoading: isLoadingAttendance } = useAttendance(
    Number(selectedBatch), 
    date
  );

  // Fetch all students in the batch to display the list
  const { data: students, isLoading: isLoadingStudents } = useStudents({ 
    batchId: selectedBatch ? Number(selectedBatch) : undefined,
    status: 'active'
  });

  const markMutation = useMarkAttendance();

  // Local state for checkboxes
  const [attendanceState, setAttendanceState] = useState<Record<number, boolean>>({});

  // Sync local state when data loads
  const handleBatchChange = (batchId: string) => {
    setSelectedBatch(batchId);
    setAttendanceState({}); // Reset on batch change
  };

  const handleMark = async (studentId: number, present: boolean) => {
    try {
      await markMutation.mutateAsync({
        studentId,
        batchId: Number(selectedBatch),
        date,
        present
      });
      // Optimistically update local UI map
      setAttendanceState(prev => ({ ...prev, [studentId]: present }));
      toast({ title: "Updated", description: "Attendance recorded" });
    } catch (err) {
      toast({ title: "Error", description: "Failed to mark attendance", variant: "destructive" });
    }
  };

  const isPresent = (studentId: number) => {
    // Check local state first, then fallback to fetched data
    if (studentId in attendanceState) return attendanceState[studentId];
    const record = existingAttendance?.find(a => a.studentId === studentId);
    return record ? record.present : false;
  };

  return (
    <div className="p-8 space-y-8 animate-in max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-primary/10 rounded-xl">
          <CalendarCheck className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Attendance</h1>
          <p className="text-muted-foreground">Mark daily attendance for batches.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-card p-6 rounded-xl border shadow-sm">
        <div className="space-y-2">
          <Label>Select Batch</Label>
          <Select value={selectedBatch} onValueChange={handleBatchChange}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a batch..." />
            </SelectTrigger>
            <SelectContent>
              {batches?.map(b => (
                <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Date</Label>
          <Input 
            type="date" 
            value={date} 
            onChange={(e) => setDate(e.target.value)} 
          />
        </div>
      </div>

      {selectedBatch && (
        <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
          {(isLoadingStudents || isLoadingAttendance) ? (
            <div className="p-12 flex justify-center">
              <Loader2 className="animate-spin" />
            </div>
          ) : !students || students.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">
              No active students in this batch.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-4 text-left font-medium">Student Name</th>
                  <th className="px-6 py-4 text-left font-medium">Status</th>
                  <th className="px-6 py-4 text-right font-medium">Mark</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {students.map(student => {
                  const present = isPresent(student.id);
                  return (
                    <tr key={student.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-6 py-4 font-medium">
                        {student.firstName} {student.lastName}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${present ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {present ? 'PRESENT' : 'ABSENT'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            size="sm" 
                            variant={present ? "default" : "outline"}
                            className={present ? "bg-green-600 hover:bg-green-700" : ""}
                            onClick={() => handleMark(student.id, true)}
                          >
                            Present
                          </Button>
                          <Button 
                            size="sm" 
                            variant={!present ? "destructive" : "outline"}
                            onClick={() => handleMark(student.id, false)}
                          >
                            Absent
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

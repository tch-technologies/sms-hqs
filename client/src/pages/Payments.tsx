import { useState } from "react";
import { useStudents } from "@/hooks/use-students";
import { usePayments, useCreatePayment } from "@/hooks/use-operations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus, CreditCard, Receipt } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { type InsertPayment } from "@shared/schema";

export default function Payments() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [newPayment, setNewPayment] = useState<Partial<InsertPayment>>({
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMethod: "cash",
    amount: 0,
    remarks: ""
  });

  const { data: recentPayments, isLoading } = usePayments();
  const { data: students } = useStudents({ status: 'active' });
  const { mutate: createPayment } = useCreatePayment();
  const { toast } = useToast();

  const selectedStudent = students?.find(s => s.id.toString() === selectedStudentId);

  // Calculate totals (Mock data for dashboard widgets, ideally from backend aggregation)
  const totalCollected = recentPayments?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;
  const pendingDues = 12500; // Mock pending due for demo

  const handleSubmit = () => {
    if (!selectedStudentId || !newPayment.amount) return;

    createPayment({
      studentId: parseInt(selectedStudentId),
      amount: Number(newPayment.amount),
      paymentDate: newPayment.paymentDate!,
      paymentMethod: newPayment.paymentMethod!,
      remarks: newPayment.remarks
    } as InsertPayment, {
      onSuccess: () => {
        setIsDialogOpen(false);
        setNewPayment({ paymentDate: new Date().toISOString().split('T')[0], paymentMethod: "cash", amount: 0, remarks: "" });
        setSelectedStudentId("");
        toast({ title: "Payment recorded successfully", description: "Receipt generated." });
      }
    });
  };

  return (
    <div className="p-8 space-y-6 animate-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Payments</h1>
          <p className="text-muted-foreground">Financial records and fee collection</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground shadow-lg shadow-primary/25">
              <Plus className="w-4 h-4 mr-2" /> Record Payment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>New Fee Payment</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Select Student</label>
                <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Search student..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-[200px]">
                    {students?.map(s => (
                      <SelectItem key={s.id} value={s.id.toString()}>{s.firstName} {s.lastName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedStudent && (
                <div className="bg-muted/30 p-3 rounded-lg text-sm space-y-1 border border-border">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Fee:</span>
                    <span className="font-medium">${selectedStudent.totalFeeAgreed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Program:</span>
                    <span>{selectedStudent.program.name}</span>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium">Amount</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input 
                    type="number" 
                    className="pl-8" 
                    value={newPayment.amount} 
                    onChange={e => setNewPayment({...newPayment, amount: parseFloat(e.target.value)})} 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Date</label>
                  <Input type="date" value={newPayment.paymentDate} onChange={e => setNewPayment({...newPayment, paymentDate: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Method</label>
                  <Select value={newPayment.paymentMethod} onValueChange={(val) => setNewPayment({...newPayment, paymentMethod: val})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="online">Online Transfer</SelectItem>
                      <SelectItem value="cheque">Cheque</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Remarks</label>
                <Input value={newPayment.remarks || ''} onChange={e => setNewPayment({...newPayment, remarks: e.target.value})} placeholder="Optional notes" />
              </div>

              <Button onClick={handleSubmit} className="w-full" disabled={!selectedStudentId || !newPayment.amount}>
                Save & Generate Receipt
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="bg-gradient-to-br from-green-50 to-white border-green-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Collected</CardTitle>
            <CreditCard className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">${totalCollected.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Lifetime revenue</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-amber-50 to-white border-amber-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Dues</CardTitle>
            <Receipt className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-700">${pendingDues.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Estimated outstanding</p>
          </CardContent>
        </Card>
      </div>

      <div className="rounded-xl border border-border/50 bg-card shadow-sm">
        <div className="p-4 border-b border-border/50 flex items-center justify-between">
          <h3 className="font-semibold">Recent Transactions</h3>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search transaction..." className="pl-10 h-9" />
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Receipt ID</TableHead>
              <TableHead>Student</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Method</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center h-24">Loading payments...</TableCell></TableRow>
            ) : recentPayments?.map(payment => (
              <TableRow key={payment.id} className="hover:bg-muted/30">
                <TableCell className="font-mono text-xs">#{payment.id.toString().padStart(6, '0')}</TableCell>
                <TableCell className="font-medium">
                  {payment.student.firstName} {payment.student.lastName}
                </TableCell>
                <TableCell>{format(new Date(payment.paymentDate), "MMM d, yyyy")}</TableCell>
                <TableCell className="capitalize">{payment.paymentMethod}</TableCell>
                <TableCell className="text-right font-bold text-green-600">
                  ${Number(payment.amount).toLocaleString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

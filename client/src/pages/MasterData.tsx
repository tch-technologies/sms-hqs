import { useRoute } from "wouter";
import { useState } from "react";
import { useCities, useCreateCity, usePrograms, useCreateProgram, useBatches, useCreateBatch } from "@/hooks/use-master-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { type InsertCity, type InsertProgram, type InsertBatch } from "@shared/schema";

export default function MasterData() {
  const [match, params] = useRoute("/:type");
  const type = params?.type || "batches";
  const { toast } = useToast();
  
  // Render specific content based on route
  if (type === "cities") return <CitiesManager />;
  if (type === "programs") return <ProgramsManager />;
  return <BatchesManager />;
}

function CitiesManager() {
  const { data: cities, isLoading } = useCities();
  const { mutate: createCity } = useCreateCity();
  const [newCity, setNewCity] = useState<InsertCity>({ name: "", state: "" });
  const [open, setOpen] = useState(false);

  const handleSubmit = () => {
    createCity(newCity, {
      onSuccess: () => { setOpen(false); setNewCity({ name: "", state: "" }); }
    });
  };

  return (
    <MasterLayout title="Cities" description="Manage city locations" onAdd={() => setOpen(true)}>
      <Table>
        <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Name</TableHead><TableHead>State</TableHead></TableRow></TableHeader>
        <TableBody>
          {cities?.map(c => <TableRow key={c.id}><TableCell>{c.id}</TableCell><TableCell>{c.name}</TableCell><TableCell>{c.state}</TableCell></TableRow>)}
        </TableBody>
      </Table>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add City</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <Input placeholder="City Name" value={newCity.name} onChange={e => setNewCity({...newCity, name: e.target.value})} />
            <Input placeholder="State" value={newCity.state || ''} onChange={e => setNewCity({...newCity, state: e.target.value})} />
            <Button onClick={handleSubmit} className="w-full">Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    </MasterLayout>
  );
}

function ProgramsManager() {
  const { data: programs } = usePrograms();
  const { mutate: createProgram } = useCreateProgram();
  const [newProgram, setNewProgram] = useState<InsertProgram>({ name: "", duration: "", baseFee: 0 });
  const [open, setOpen] = useState(false);

  const handleSubmit = () => {
    createProgram(newProgram, {
      onSuccess: () => { setOpen(false); setNewProgram({ name: "", duration: "", baseFee: 0 }); }
    });
  };

  return (
    <MasterLayout title="Programs" description="Manage course offerings" onAdd={() => setOpen(true)}>
      <Table>
        <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Duration</TableHead><TableHead>Base Fee</TableHead></TableRow></TableHeader>
        <TableBody>
          {programs?.map(p => <TableRow key={p.id}><TableCell>{p.name}</TableCell><TableCell>{p.duration}</TableCell><TableCell>${p.baseFee}</TableCell></TableRow>)}
        </TableBody>
      </Table>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Program</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <Input placeholder="Program Name" value={newProgram.name} onChange={e => setNewProgram({...newProgram, name: e.target.value})} />
            <Input placeholder="Duration (e.g. 6 Months)" value={newProgram.duration} onChange={e => setNewProgram({...newProgram, duration: e.target.value})} />
            <Input type="number" placeholder="Base Fee" value={newProgram.baseFee} onChange={e => setNewProgram({...newProgram, baseFee: parseFloat(e.target.value)})} />
            <Button onClick={handleSubmit} className="w-full">Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    </MasterLayout>
  );
}

function BatchesManager() {
  const { data: batches } = useBatches();
  const { data: programs } = usePrograms();
  const { mutate: createBatch } = useCreateBatch();
  const [newBatch, setNewBatch] = useState<Partial<InsertBatch>>({ name: "", capacity: 30, startDate: "", endDate: "" });
  const [open, setOpen] = useState(false);

  const handleSubmit = () => {
    if (!newBatch.programId) return;
    createBatch(newBatch as InsertBatch, {
      onSuccess: () => { setOpen(false); setNewBatch({ name: "", capacity: 30, startDate: "", endDate: "" }); }
    });
  };

  return (
    <MasterLayout title="Batches" description="Manage class batches" onAdd={() => setOpen(true)}>
      <Table>
        <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Program</TableHead><TableHead>Start Date</TableHead><TableHead>Capacity</TableHead></TableRow></TableHeader>
        <TableBody>
          {batches?.map(b => <TableRow key={b.id}><TableCell>{b.name}</TableCell><TableCell>{b.program.name}</TableCell><TableCell>{b.startDate}</TableCell><TableCell>{b.capacity}</TableCell></TableRow>)}
        </TableBody>
      </Table>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Batch</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <Select onValueChange={(val) => setNewBatch({...newBatch, programId: parseInt(val)})}>
              <SelectTrigger><SelectValue placeholder="Select Program" /></SelectTrigger>
              <SelectContent>{programs?.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>)}</SelectContent>
            </Select>
            <Input placeholder="Batch Name" value={newBatch.name} onChange={e => setNewBatch({...newBatch, name: e.target.value})} />
            <div className="grid grid-cols-2 gap-4">
              <Input type="date" value={newBatch.startDate} onChange={e => setNewBatch({...newBatch, startDate: e.target.value})} />
              <Input type="date" value={newBatch.endDate} onChange={e => setNewBatch({...newBatch, endDate: e.target.value})} />
            </div>
            <Input type="number" placeholder="Capacity" value={newBatch.capacity} onChange={e => setNewBatch({...newBatch, capacity: parseInt(e.target.value)})} />
            <Button onClick={handleSubmit} className="w-full">Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    </MasterLayout>
  );
}

function MasterLayout({ title, description, children, onAdd }: { title: string, description: string, children: React.ReactNode, onAdd: () => void }) {
  return (
    <div className="p-8 space-y-6 animate-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
        </div>
        <Button onClick={onAdd}><Plus className="w-4 h-4 mr-2" /> Add New</Button>
      </div>
      <div className="rounded-xl border border-border/50 bg-card shadow-sm overflow-hidden">
        {children}
      </div>
    </div>
  );
}

import { useState } from "react";
import { useCities, useCreateCity, usePrograms, useCreateProgram, useBatches, useCreateBatch } from "@/hooks/use-master-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Plus, MapPin, Layers, Settings, Loader2 } from "lucide-react";

export default function MasterData() {
  return (
    <div className="p-8 space-y-8 animate-in max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Master Data</h1>
        <p className="text-muted-foreground mt-1">Configure system-wide settings and lists.</p>
      </div>

      <Tabs defaultValue="batches" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="batches">Batches</TabsTrigger>
          <TabsTrigger value="programs">Programs</TabsTrigger>
          <TabsTrigger value="cities">Cities</TabsTrigger>
        </TabsList>
        <TabsContent value="batches" className="mt-6">
          <BatchesManager />
        </TabsContent>
        <TabsContent value="programs" className="mt-6">
          <ProgramsManager />
        </TabsContent>
        <TabsContent value="cities" className="mt-6">
          <CitiesManager />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function BatchesManager() {
  const { data: batches, isLoading } = useBatches();
  const { data: programs } = usePrograms();
  const createMutation = useCreateBatch();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await createMutation.mutateAsync({
        name: formData.get("name") as string,
        programId: Number(formData.get("programId")),
        startDate: formData.get("startDate") as string,
        endDate: formData.get("endDate") as string,
        capacity: Number(formData.get("capacity"))
      });
      setIsOpen(false);
      toast({ title: "Success", description: "Batch created" });
    } catch (err) {
      toast({ title: "Error", description: "Failed to create batch", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold flex items-center gap-2"><Layers className="w-5 h-5" /> All Batches</h3>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2" /> New Batch</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Batch</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Batch Name</Label>
                <Input name="name" required placeholder="Summer 2024" />
              </div>
              <div className="space-y-2">
                <Label>Program</Label>
                <Select name="programId" required>
                  <SelectTrigger><SelectValue placeholder="Select Program" /></SelectTrigger>
                  <SelectContent>
                    {programs?.map(p => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Start Date</Label><Input type="date" name="startDate" required /></div>
                <div className="space-y-2"><Label>End Date</Label><Input type="date" name="endDate" required /></div>
              </div>
              <div className="space-y-2"><Label>Capacity</Label><Input type="number" name="capacity" required /></div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending}>Create</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {isLoading ? <Loader2 className="animate-spin" /> : batches?.map(batch => (
          <div key={batch.id} className="bg-card p-4 rounded-xl border shadow-sm hover:shadow-md transition-all">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-bold">{batch.name}</h4>
                <p className="text-sm text-primary font-medium mt-1">{batch.program?.name}</p>
              </div>
              <div className="text-right text-xs text-muted-foreground">
                <p>{new Date(batch.startDate).toLocaleDateString()}</p>
                <p>to {new Date(batch.endDate).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Capacity: {batch.capacity}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${new Date() >= new Date(batch.startDate) && new Date() <= new Date(batch.endDate) ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                {new Date() > new Date(batch.endDate) ? 'Completed' : new Date() < new Date(batch.startDate) ? 'Upcoming' : 'Active'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProgramsManager() {
  const { data: programs, isLoading } = usePrograms();
  const createMutation = useCreateProgram();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await createMutation.mutateAsync({
        name: formData.get("name") as string,
        duration: formData.get("duration") as string,
        baseFee: Number(formData.get("baseFee"))
      });
      setIsOpen(false);
      toast({ title: "Success", description: "Program created" });
    } catch (err) {
      toast({ title: "Error", description: "Failed to create program" });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold flex items-center gap-2"><Settings className="w-5 h-5" /> All Programs</h3>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2" /> New Program</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Program</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              <div className="space-y-2"><Label>Program Name</Label><Input name="name" required /></div>
              <div className="space-y-2"><Label>Duration</Label><Input name="duration" placeholder="e.g. 6 months" required /></div>
              <div className="space-y-2"><Label>Base Fee</Label><Input name="baseFee" type="number" required /></div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending}>Create</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 border-b">
            <tr>
              <th className="px-6 py-3 text-left">Name</th>
              <th className="px-6 py-3 text-left">Duration</th>
              <th className="px-6 py-3 text-right">Base Fee</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? <tr><td colSpan={3} className="p-6 text-center">Loading...</td></tr> : programs?.map(p => (
              <tr key={p.id}>
                <td className="px-6 py-3 font-medium">{p.name}</td>
                <td className="px-6 py-3 text-muted-foreground">{p.duration}</td>
                <td className="px-6 py-3 text-right">${Number(p.baseFee).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CitiesManager() {
  const { data: cities, isLoading } = useCities();
  const createMutation = useCreateCity();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await createMutation.mutateAsync({
        name: formData.get("name") as string,
        state: formData.get("state") as string
      });
      setIsOpen(false);
      toast({ title: "Success", description: "City created" });
    } catch (err) {
      toast({ title: "Error", description: "Failed to create city" });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold flex items-center gap-2"><MapPin className="w-5 h-5" /> All Cities</h3>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2" /> New City</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add City</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              <div className="space-y-2"><Label>City Name</Label><Input name="name" required /></div>
              <div className="space-y-2"><Label>State/Region</Label><Input name="state" /></div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending}>Create</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {isLoading ? <Loader2 className="animate-spin" /> : cities?.map(c => (
          <div key={c.id} className="bg-card p-3 rounded-lg border shadow-sm flex items-center justify-between">
            <div>
              <p className="font-medium">{c.name}</p>
              {c.state && <p className="text-xs text-muted-foreground">{c.state}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

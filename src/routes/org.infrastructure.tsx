import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Building2, MapPin, Layers, BadgeCheck, Boxes, Plus, Search, Trash2,
  Home, Landmark, Building, DoorOpen, ChevronRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { ScrollTabsList } from "@/components/shell/ScrollTabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/org/infrastructure")({
  head: () => ({ meta: [{ title: "Organization Infrastructure — SeerHR" }, { name: "description", content: "Master data for branches, buildings, blocks, floors, departments and designations." }] }),
  component: Infrastructure,
});

// --- Sample data ---
const BRANCHES = [
  { id: "BLR-HQ", name: "Bengaluru HQ", city: "Bengaluru", state: "Karnataka", country: "India", address: "Prestige Trade Tower, Palace Road", pin: "560001", employees: 268, buildings: 2 },
  { id: "MUM-01", name: "Mumbai — BKC", city: "Mumbai", state: "Maharashtra", country: "India", address: "One BKC, Bandra Kurla Complex", pin: "400051", employees: 96, buildings: 1 },
  { id: "PUN-01", name: "Pune — Hinjewadi", city: "Pune", state: "Maharashtra", country: "India", address: "Blue Ridge, Phase 1", pin: "411057", employees: 58, buildings: 1 },
  { id: "CHN-01", name: "Chennai — OMR", city: "Chennai", state: "Tamil Nadu", country: "India", address: "Olympia Tech Park, Guindy", pin: "600032", employees: 42, buildings: 1 },
  { id: "DEL-01", name: "Delhi NCR — Gurugram", city: "Gurugram", state: "Haryana", country: "India", address: "DLF Cyber City, Phase 3", pin: "122002", employees: 18, buildings: 1 },
];

const BUILDINGS = [
  { id: "BLD-01", name: "Tower A — Emerald", branch: "Bengaluru HQ", floors: 8, blocks: 2, capacity: 320 },
  { id: "BLD-02", name: "Tower B — Sapphire", branch: "Bengaluru HQ", floors: 6, blocks: 2, capacity: 220 },
  { id: "BLD-03", name: "BKC Cube", branch: "Mumbai — BKC", floors: 4, blocks: 1, capacity: 140 },
  { id: "BLD-04", name: "Hinjewadi Plaza", branch: "Pune — Hinjewadi", floors: 3, blocks: 1, capacity: 90 },
];

const BLOCKS = [
  { id: "BLK-A1", name: "A-Wing", building: "Tower A — Emerald", floors: 8 },
  { id: "BLK-A2", name: "B-Wing", building: "Tower A — Emerald", floors: 8 },
  { id: "BLK-B1", name: "North Block", building: "Tower B — Sapphire", floors: 6 },
  { id: "BLK-B2", name: "South Block", building: "Tower B — Sapphire", floors: 6 },
];

const FLOORS = [
  { id: "FLR-01", name: "Ground Floor", building: "Tower A — Emerald", block: "A-Wing", seats: 42, occupied: 38 },
  { id: "FLR-02", name: "1st Floor", building: "Tower A — Emerald", block: "A-Wing", seats: 48, occupied: 45 },
  { id: "FLR-03", name: "2nd Floor", building: "Tower A — Emerald", block: "A-Wing", seats: 48, occupied: 40 },
  { id: "FLR-04", name: "3rd Floor", building: "Tower A — Emerald", block: "B-Wing", seats: 48, occupied: 30 },
  { id: "FLR-05", name: "4th Floor", building: "Tower A — Emerald", block: "B-Wing", seats: 48, occupied: 22 },
];

const DEPARTMENTS = [
  { code: "ENG", name: "Engineering", head: "Manish Patel", parent: "—", count: 184 },
  { code: "ENG-PLT", name: "Platform Engineering", head: "Arjun Kapoor", parent: "Engineering", count: 62 },
  { code: "ENG-APP", name: "Application Engineering", head: "Ananya Sharma", parent: "Engineering", count: 84 },
  { code: "SLS", name: "Sales", head: "Vikram Iyer", parent: "—", count: 106 },
  { code: "OPS", name: "Operations", head: "Kavya Menon", parent: "—", count: 88 },
  { code: "HR", name: "HR & Admin", head: "Priya Nair", parent: "—", count: 42 },
  { code: "FIN", name: "Finance", head: "Rohit Deshmukh", parent: "—", count: 34 },
  { code: "MKT", name: "Marketing", head: "Sneha Rao", parent: "—", count: 28 },
];

const DESIGNATIONS = [
  { level: 1, name: "Associate", grade: "L1", band: "Entry" },
  { level: 2, name: "Senior Associate", grade: "L2", band: "Entry" },
  { level: 3, name: "Assistant Manager", grade: "M1", band: "Mid" },
  { level: 4, name: "Manager", grade: "M2", band: "Mid" },
  { level: 5, name: "Senior Manager", grade: "M3", band: "Senior" },
  { level: 6, name: "Director", grade: "D1", band: "Senior" },
  { level: 7, name: "Vice President", grade: "VP", band: "Executive" },
  { level: 8, name: "Senior Vice President", grade: "SVP", band: "Executive" },
  { level: 9, name: "C-Level", grade: "CXO", band: "Executive" },
];

function StatTile({ icon: Icon, label, value, tone = "emerald" }: { icon: any; label: string; value: string | number; tone?: "emerald" | "gold" }) {
  return (
    <Card className="shadow-card">
      <CardContent className="p-4 flex items-center gap-3">
        <div className={cn("grid h-11 w-11 place-items-center rounded-xl text-white", tone === "emerald" ? "bg-gradient-emerald" : "bg-gold")}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <div className="text-2xl font-bold tracking-tight">{value}</div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">{label} {required && <span className="text-destructive">*</span>}</Label>
      {children}
    </div>
  );
}

function AddBranchDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-gradient-emerald text-white"><Plus className="h-4 w-4" /> Add Branch</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Landmark className="h-5 w-5 text-primary" /> Add Branch</DialogTitle>
          <DialogDescription>Register a new office location for your organization.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Branch Name" required><Input placeholder="Bengaluru HQ" /></Field>
            <Field label="Branch Code" required><Input placeholder="BLR-HQ" /></Field>
          </div>
          <Field label="Street Address" required><Textarea rows={2} placeholder="Building, street, area" /></Field>
          <div className="grid grid-cols-3 gap-4">
            <Field label="City" required><Input placeholder="Bengaluru" /></Field>
            <Field label="State" required><Input placeholder="Karnataka" /></Field>
            <Field label="PIN Code" required><Input placeholder="560001" /></Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Country"><Input defaultValue="India" /></Field>
            <Field label="GST Registration"><Input placeholder="29ABCDE1234F1Z5" /></Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Contact Phone"><Input placeholder="+91 80 1234 5678" /></Field>
            <Field label="Branch Head"><Input placeholder="Search employee" /></Field>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button className="bg-gradient-emerald text-white">Create Branch</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddBuildingDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-gradient-emerald text-white"><Plus className="h-4 w-4" /> Add Building</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Building className="h-5 w-5 text-primary" /> Add Building</DialogTitle>
          <DialogDescription>Add a tower or building under an existing branch.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Building Name" required><Input placeholder="Tower A — Emerald" /></Field>
            <Field label="Building Code"><Input placeholder="BLD-01" /></Field>
          </div>
          <Field label="Branch" required>
            <Select>
              <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
              <SelectContent>
                {BRANCHES.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <div className="grid grid-cols-3 gap-4">
            <Field label="Total Floors"><Input type="number" placeholder="8" /></Field>
            <Field label="No. of Blocks"><Input type="number" placeholder="2" /></Field>
            <Field label="Seat Capacity"><Input type="number" placeholder="320" /></Field>
          </div>
          <Field label="Notes"><Textarea rows={2} placeholder="Amenities, notes, entrances…" /></Field>
        </div>
        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button className="bg-gradient-emerald text-white">Create Building</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddBlockDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-gradient-emerald text-white"><Plus className="h-4 w-4" /> Add Block</Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Boxes className="h-5 w-5 text-primary" /> Add Block / Wing</DialogTitle>
          <DialogDescription>Split a building into wings or blocks for finer allocation.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <Field label="Block Name" required><Input placeholder="A-Wing" /></Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Branch" required>
              <Select>
                <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
                <SelectContent>
                  {BRANCHES.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Building" required>
              <Select>
                <SelectTrigger><SelectValue placeholder="Select building" /></SelectTrigger>
                <SelectContent>
                  {BUILDINGS.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
          </div>
          <Field label="Floors served"><Input placeholder="Ground – 8" /></Field>
        </div>

        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button className="bg-gradient-emerald text-white">Create Block</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddFloorDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-gradient-emerald text-white"><Plus className="h-4 w-4" /> Add Floor</Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><DoorOpen className="h-5 w-5 text-primary" /> Add Floor</DialogTitle>
          <DialogDescription>Define a floor with seat capacity for planning.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <Field label="Floor Name" required><Input placeholder="3rd Floor" /></Field>
          <Field label="Branch" required>
            <Select><SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
              <SelectContent>{BRANCHES.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Building" required>
              <Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{BUILDINGS.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Block">
              <Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{BLOCKS.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Seat Capacity"><Input type="number" placeholder="48" /></Field>
            <Field label="Occupancy"><Input type="number" placeholder="0" /></Field>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button className="bg-gradient-emerald text-white">Create Floor</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddDepartmentDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-gradient-emerald text-white"><Plus className="h-4 w-4" /> Add Department</Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Layers className="h-5 w-5 text-primary" /> Add Department</DialogTitle>
          <DialogDescription>Create a department or sub-department in your hierarchy.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Department Name" required><Input placeholder="Engineering" /></Field>
            <Field label="Department Code"><Input placeholder="ENG" /></Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Branch" required>
              <Select>
                <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
                <SelectContent>
                  {BRANCHES.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Building">
              <Select>
                <SelectTrigger><SelectValue placeholder="Select building" /></SelectTrigger>
                <SelectContent>
                  {BUILDINGS.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
          </div>
          <Field label="Parent Department">
            <Select>
              <SelectTrigger><SelectValue placeholder="— None —" /></SelectTrigger>
              <SelectContent>
                {DEPARTMENTS.filter(d => d.parent === "—").map(d => <SelectItem key={d.code} value={d.code}>{d.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Department Head"><Input placeholder="Search employee" /></Field>
          <Field label="Description"><Textarea rows={2} placeholder="Short description of the function" /></Field>
        </div>
        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button className="bg-gradient-emerald text-white">Create Department</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddDesignationDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-gradient-emerald text-white"><Plus className="h-4 w-4" /> Add Designation</Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><BadgeCheck className="h-5 w-5 text-primary" /> Add Designation</DialogTitle>
          <DialogDescription>Define a job title mapped to a grade and band.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Designation Name" required><Input placeholder="Senior Manager" /></Field>
            <Field label="Grade Code" required><Input placeholder="M3" /></Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Branch" required>
              <Select>
                <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
                <SelectContent>
                  {BRANCHES.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Department" required>
              <Select>
                <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map(d => <SelectItem key={d.code} value={d.code}>{d.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Level" required><Input type="number" placeholder="5" /></Field>
            <Field label="Band">
              <Select>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {["Entry","Mid","Senior","Executive"].map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
          </div>
          <Field label="Description"><Textarea rows={2} placeholder="Role scope, expected responsibilities" /></Field>
        </div>
        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button className="bg-gradient-emerald text-white">Create Designation</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function SearchBar({ placeholder }: { placeholder: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 flex-1 min-w-[240px] max-w-md">
      <Search className="h-4 w-4 text-muted-foreground" />
      <Input placeholder={placeholder} className="border-0 bg-transparent p-0 h-6 focus-visible:ring-0" />
    </div>
  );
}

function Infrastructure() {
  const [tab, setTab] = useState("branches");
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Building2 className="h-6 w-6 text-primary" /> Organization Infrastructure
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Central master data — branches, buildings, blocks, floors, departments and designations.
          </p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
        <StatTile icon={Landmark} label="Branches" value={BRANCHES.length} />
        <StatTile icon={Building} label="Buildings" value={BUILDINGS.length} tone="gold" />
        <StatTile icon={Boxes} label="Blocks" value={BLOCKS.length} />
        <StatTile icon={DoorOpen} label="Floors" value={FLOORS.length} tone="gold" />
        <StatTile icon={Layers} label="Departments" value={DEPARTMENTS.length} />
        <StatTile icon={BadgeCheck} label="Designations" value={DESIGNATIONS.length} tone="gold" />
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <ScrollTabsList>
          <TabsTrigger value="branches"><Landmark className="h-4 w-4" /> Branches</TabsTrigger>
          <TabsTrigger value="buildings"><Building className="h-4 w-4" /> Buildings</TabsTrigger>
          <TabsTrigger value="blocks"><Boxes className="h-4 w-4" /> Blocks</TabsTrigger>
          <TabsTrigger value="floors"><DoorOpen className="h-4 w-4" /> Floors</TabsTrigger>
          <TabsTrigger value="departments"><Layers className="h-4 w-4" /> Departments</TabsTrigger>
          <TabsTrigger value="designations"><BadgeCheck className="h-4 w-4" /> Designations</TabsTrigger>
        </ScrollTabsList>

        {/* Branches */}
        <TabsContent value="branches" className="pt-4 space-y-4">
          <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap gap-3 items-center">
            <SearchBar placeholder="Search branches by name, city…" />
            <div className="ml-auto"><AddBranchDialog /></div>
          </CardContent></Card>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {BRANCHES.map(b => (
              <Card key={b.id} className="shadow-card hover:shadow-premium transition">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-emerald text-white"><Landmark className="h-5 w-5" /></div>
                      <div>
                        <CardTitle className="text-base">{b.name}</CardTitle>
                        <div className="text-xs text-muted-foreground">{b.id}</div>
                      </div>
                    </div>
                    <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">{b.employees} emp</Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-0 space-y-3 text-sm">
                  <div className="flex items-start gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
                    <div>
                      <div>{b.address}</div>
                      <div>{b.city}, {b.state} — {b.pin}</div>
                      <div>{b.country}</div>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{b.buildings} buildings</span>
                    <Button variant="ghost" size="sm">Manage <ChevronRight className="h-4 w-4" /></Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Buildings */}
        <TabsContent value="buildings" className="pt-4 space-y-4">
          <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap gap-3 items-center">
            <SearchBar placeholder="Search buildings…" />
            <div className="ml-auto"><AddBuildingDialog /></div>
          </CardContent></Card>
          <Card className="shadow-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="p-3 text-left">Building</th>
                  <th className="p-3 text-left">Branch</th>
                  <th className="p-3 text-left">Floors</th>
                  <th className="p-3 text-left">Blocks</th>
                  <th className="p-3 text-left">Capacity</th>
                  <th className="p-3 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {BUILDINGS.map(b => (
                  <tr key={b.id} className="hover:bg-muted/30">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-emerald text-white"><Building className="h-4 w-4" /></div>
                        <div>
                          <div className="font-semibold">{b.name}</div>
                          <div className="text-xs text-muted-foreground">{b.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-muted-foreground">{b.branch}</td>
                    <td className="p-3">{b.floors}</td>
                    <td className="p-3">{b.blocks}</td>
                    <td className="p-3"><Badge variant="outline" className="border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]">{b.capacity} seats</Badge></td>
                    <td className="p-3"><Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-muted-foreground" /></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </TabsContent>

        {/* Blocks */}
        <TabsContent value="blocks" className="pt-4 space-y-4">
          <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap gap-3 items-center">
            <SearchBar placeholder="Search blocks…" />
            <div className="ml-auto"><AddBlockDialog /></div>
          </CardContent></Card>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {BLOCKS.map(b => (
              <Card key={b.id} className="shadow-card">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-emerald text-white"><Boxes className="h-5 w-5" /></div>
                    <Badge variant="outline" className="border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]">{b.floors} floors</Badge>
                  </div>
                  <div className="font-semibold pt-1">{b.name}</div>
                  <div className="text-xs text-muted-foreground">{b.building}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Floors */}
        <TabsContent value="floors" className="pt-4 space-y-4">
          <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap gap-3 items-center">
            <SearchBar placeholder="Search floors…" />
            <div className="ml-auto"><AddFloorDialog /></div>
          </CardContent></Card>
          <Card className="shadow-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="p-3 text-left">Floor</th>
                  <th className="p-3 text-left">Building</th>
                  <th className="p-3 text-left">Block</th>
                  <th className="p-3 text-left">Seats</th>
                  <th className="p-3 text-left">Occupancy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {FLOORS.map(f => {
                  const pct = Math.round((f.occupied / f.seats) * 100);
                  return (
                    <tr key={f.id} className="hover:bg-muted/30">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-emerald text-white"><DoorOpen className="h-4 w-4" /></div>
                          <div className="font-semibold">{f.name}</div>
                        </div>
                      </td>
                      <td className="p-3 text-muted-foreground">{f.building}</td>
                      <td className="p-3 text-muted-foreground">{f.block}</td>
                      <td className="p-3">{f.seats}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2 min-w-[160px]">
                          <div className="h-2 flex-1 rounded-full bg-muted overflow-hidden">
                            <div className="h-full bg-gradient-emerald" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-xs text-muted-foreground w-24">{f.occupied}/{f.seats} ({pct}%)</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        </TabsContent>

        {/* Departments */}
        <TabsContent value="departments" className="pt-4 space-y-4">
          <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap gap-3 items-center">
            <SearchBar placeholder="Search departments…" />
            <div className="ml-auto"><AddDepartmentDialog /></div>
          </CardContent></Card>
          <Card className="shadow-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="p-3 text-left">Department</th>
                  <th className="p-3 text-left">Code</th>
                  <th className="p-3 text-left">Parent</th>
                  <th className="p-3 text-left">Head</th>
                  <th className="p-3 text-left">Employees</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {DEPARTMENTS.map(d => (
                  <tr key={d.code} className="hover:bg-muted/30">
                    <td className="p-3 font-semibold">{d.name}</td>
                    <td className="p-3 text-muted-foreground">{d.code}</td>
                    <td className="p-3 text-muted-foreground">{d.parent}</td>
                    <td className="p-3">{d.head}</td>
                    <td className="p-3"><Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">{d.count}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </TabsContent>

        {/* Designations */}
        <TabsContent value="designations" className="pt-4 space-y-4">
          <Card className="shadow-card"><CardContent className="p-4 flex flex-wrap gap-3 items-center">
            <SearchBar placeholder="Search designations…" />
            <div className="ml-auto"><AddDesignationDialog /></div>
          </CardContent></Card>
          <Card className="shadow-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="p-3 text-left">Level</th>
                  <th className="p-3 text-left">Designation</th>
                  <th className="p-3 text-left">Grade</th>
                  <th className="p-3 text-left">Band</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {DESIGNATIONS.map(d => (
                  <tr key={d.name} className="hover:bg-muted/30">
                    <td className="p-3"><Badge variant="outline" className="border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]">L{d.level}</Badge></td>
                    <td className="p-3 font-semibold">{d.name}</td>
                    <td className="p-3 text-muted-foreground">{d.grade}</td>
                    <td className="p-3">
                      <Badge variant="outline" className={cn(
                        d.band === "Executive" ? "border-primary/30 bg-primary/10 text-primary"
                        : d.band === "Senior" ? "border-gold/30 bg-gold/10 text-[oklch(0.35_0.08_85)]"
                        : "border-border bg-muted/40 text-muted-foreground"
                      )}>{d.band}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
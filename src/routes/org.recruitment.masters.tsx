import { createFileRoute } from "@tanstack/react-router";
import { Tabs, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { ScrollTabsList } from "@/components/shell/ScrollTabs";
import { CrudSection } from "@/components/shell/CrudSection";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useState } from "react";
import { Briefcase, Users, MessagesSquare, ListChecks, Palette, Building, FileSignature } from "lucide-react";
import { JOB_TYPES, STATUSES } from "@/lib/recruitment-data";

export const Route = createFileRoute("/org/recruitment/masters")({
  head: () => ({
    meta: [
      { title: "Recruitment Master — SeerHR" },
      { name: "description", content: "Configure job types, sources, interview types, onboarding checklists and hiring brand settings." },
      { property: "og:title", content: "Recruitment Master — SeerHR" },
      { property: "og:description", content: "Configure job types, sources, interview types and hiring brand settings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RecruitmentMasters,
});

const nameDescStatus = [
  { key: "name", label: "Name", required: true },
  { key: "description", label: "Description", type: "textarea" as const, full: true },
  { key: "status", label: "Status", type: "select" as const, options: STATUSES, required: true, badge: true },
];

function RecruitmentMasters() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Recruitment Master</h1>
        <p className="text-sm text-muted-foreground">Configuration that powers job postings, interviews and offers.</p>
      </div>

      <Tabs defaultValue="job-type">
        <ScrollTabsList>
          <TabsTrigger value="job-type"><Briefcase className="h-4 w-4" /> Job Type</TabsTrigger>
          <TabsTrigger value="sources"><Users className="h-4 w-4" /> Candidate Sources</TabsTrigger>
          <TabsTrigger value="interview-types"><MessagesSquare className="h-4 w-4" /> Interview Types</TabsTrigger>
          <TabsTrigger value="checklists"><ListChecks className="h-4 w-4" /> Onboarding Checklists</TabsTrigger>
          <TabsTrigger value="brand"><Palette className="h-4 w-4" /> Brand Settings</TabsTrigger>
          <TabsTrigger value="about"><Building className="h-4 w-4" /> About Company</TabsTrigger>
          <TabsTrigger value="offer"><FileSignature className="h-4 w-4" /> Offer Letter Template</TabsTrigger>
        </ScrollTabsList>

        <TabsContent value="job-type" className="mt-6">
          <CrudSection
            icon={Briefcase} title="Job Type" desc="Employment types used across job postings."
            addLabel="Add Job Type" idPrefix="JT" fields={nameDescStatus}
            seed={JOB_TYPES.map((n, i) => ({ id: `JT-00${i + 1}`, name: n, description: `${n} engagement`, status: "Active" }))}
          />
        </TabsContent>

        <TabsContent value="sources" className="mt-6">
          <CrudSection
            icon={Users} title="Candidate Sources" desc="Where your applicants come from."
            addLabel="Add Source" idPrefix="CS" fields={nameDescStatus}
            seed={[
              { id: "CS-001", name: "Referral", description: "Employee referral programme", status: "Active" },
              { id: "CS-002", name: "LinkedIn", description: "Inbound and outbound sourcing", status: "Active" },
              { id: "CS-003", name: "Career Portal", description: "Applications from the careers site", status: "Active" },
            ]}
          />
        </TabsContent>

        <TabsContent value="interview-types" className="mt-6">
          <CrudSection
            icon={MessagesSquare} title="Interview Types" desc="Modes in which interviews are conducted."
            addLabel="Add Interview Type" idPrefix="IT" fields={nameDescStatus}
            seed={[
              { id: "IT-001", name: "Telephonic", description: "Initial screening call", status: "Active" },
              { id: "IT-002", name: "Video Call", description: "Remote panel interview", status: "Active" },
              { id: "IT-003", name: "Face to Face", description: "On-site interview", status: "Active" },
            ]}
          />
        </TabsContent>

        <TabsContent value="checklists" className="mt-6">
          <CrudSection
            icon={ListChecks} title="Onboarding Checklists" desc="Tasks completed before a candidate becomes an employee."
            addLabel="Add Checklist" idPrefix="OC"
            fields={[
              { key: "name", label: "Checklist Name", required: true },
              { key: "items", label: "Items (comma separated)", type: "textarea", full: true, required: true, placeholder: "Offer signed, BGV, Asset allocation" },
              { key: "status", label: "Status", type: "select", options: STATUSES, required: true, badge: true },
              { key: "description", label: "Description", type: "textarea", full: true },
            ]}
            seed={[
              { id: "OC-001", name: "Day 0 Documentation", items: "Offer signed, ID proofs, BGV initiated", status: "Active", description: "Completed before joining date." },
              { id: "OC-002", name: "Day 1 Setup", items: "Laptop, Email ID, Access cards", status: "Active", description: "IT and admin provisioning." },
            ]}
          />
        </TabsContent>

        <TabsContent value="brand" className="mt-6"><BrandSettings /></TabsContent>
        <TabsContent value="about" className="mt-6"><AboutCompany /></TabsContent>
        <TabsContent value="offer" className="mt-6"><OfferTemplate /></TabsContent>
      </Tabs>
    </div>
  );
}

function BrandSettings() {
  const [title, setTitle] = useState("Careers at Seereon");
  const [footer, setFooter] = useState("© 2026 Seereon Consulting & IT Services. All rights reserved.");
  return (
    <Card className="shadow-card"><CardContent className="p-6 space-y-4">
      <div className="font-semibold">Career Portal Brand Settings</div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Logo</Label><Input type="file" /></div>
        <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Favicon</Label><Input type="file" /></div>
        <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Title</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Footer Text</Label><Input value={footer} onChange={(e) => setFooter(e.target.value)} /></div>
      </div>
      <Button className="bg-gradient-emerald text-white" onClick={() => toast.success("Brand settings saved")}>Save brand settings</Button>
    </CardContent></Card>
  );
}

function AboutCompany() {
  const [mission, setMission] = useState("Make people operations effortless for growing companies.");
  const [size, setSize] = useState("501-1000");
  const [industry, setIndustry] = useState("Software & Technology");
  return (
    <Card className="shadow-card"><CardContent className="p-6 space-y-4">
      <div className="font-semibold">About Company</div>
      <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Mission</Label><Textarea rows={3} value={mission} onChange={(e) => setMission(e.target.value)} /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Company Size</Label><Input value={size} onChange={(e) => setSize(e.target.value)} /></div>
        <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Industry</Label><Input value={industry} onChange={(e) => setIndustry(e.target.value)} /></div>
      </div>
      <Button className="bg-gradient-emerald text-white" onClick={() => toast.success("Company profile saved")}>Save</Button>
    </CardContent></Card>
  );
}

const DEFAULT_TEMPLATE = `Dear {{candidate_name}},

We are delighted to offer you the position of {{position}} in the {{department}} department at {{company_name}}.

Your annual compensation will be {{salary}}, along with a joining bonus of {{bonus}}.
Your expected date of joining is {{start_date}}. This offer is valid until {{expiry_date}}.

Benefits: {{benefits}}

Warm regards,
People Team`;

function OfferTemplate() {
  const [tpl, setTpl] = useState(DEFAULT_TEMPLATE);
  return (
    <Card className="shadow-card"><CardContent className="p-6 space-y-4">
      <div>
        <div className="font-semibold">Offer Letter Template</div>
        <div className="text-xs text-muted-foreground">
          Placeholders: {"{{candidate_name}} {{position}} {{department}} {{salary}} {{bonus}} {{start_date}} {{expiry_date}} {{benefits}}"}
        </div>
      </div>
      <Textarea rows={16} className="font-mono text-xs" value={tpl} onChange={(e) => setTpl(e.target.value)} />
      <Button className="bg-gradient-emerald text-white" onClick={() => toast.success("Offer letter template saved")}>Save template</Button>
    </CardContent></Card>
  );
}

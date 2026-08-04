import { createFileRoute } from "@tanstack/react-router";
import { GraduationCap, UserCheck, Tags, CalendarRange, ClipboardCheck, BookOpen } from "lucide-react";
import { TrainingAssignmentsTab, GettingStartedTab } from "@/components/training/TrainingTabs";
import { Tabs, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { ScrollTabsList } from "@/components/shell/ScrollTabs";
import { CrudSection } from "@/components/shell/CrudSection";
import { BRANCHES } from "@/lib/hr-data";
import { DEPARTMENT_NAMES } from "@/lib/finance-data";
import {
  TRAINERS, TRAINING_TYPES, TRAININGS, TRAINING_STATUSES, TRAINING_TYPE_NAMES, TRAINER_NAMES,
} from "@/lib/training-data";

const ALL_BRANCHES = Object.values(BRANCHES).flat();

export const Route = createFileRoute("/org/training")({
  head: () => ({
    meta: [
      { title: "Training — SeerHR" },
      { name: "description", content: "Maintain trainers, training types and scheduled training programmes." },
      { property: "og:title", content: "Training — SeerHR" },
      { property: "og:description", content: "Maintain trainers, training types and scheduled training programmes." },
    ],
  }),
  component: TrainingPage,
});

function TrainingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <GraduationCap className="h-6 w-6 text-primary" /> Training
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Trainer directory, training categories and the training calendar.
        </p>
      </div>

      <Tabs defaultValue="assignments">
        <ScrollTabsList>
          <TabsTrigger value="assignments"><ClipboardCheck className="h-4 w-4" /> Assigned Trainings</TabsTrigger>
          <TabsTrigger value="getting-started"><BookOpen className="h-4 w-4" /> Getting Started</TabsTrigger>
          <TabsTrigger value="trainers"><UserCheck className="h-4 w-4" /> Trainer List</TabsTrigger>
          <TabsTrigger value="types"><Tags className="h-4 w-4" /> Training Type</TabsTrigger>
          <TabsTrigger value="trainings"><CalendarRange className="h-4 w-4" /> Trainings</TabsTrigger>
        </ScrollTabsList>

        <TabsContent value="assignments" className="pt-4">
          <TrainingAssignmentsTab />
        </TabsContent>

        <TabsContent value="getting-started" className="pt-4">
          <GettingStartedTab />
        </TabsContent>

        <TabsContent value="trainers" className="pt-4">
          <CrudSection
            icon={UserCheck} title="Trainer List Master" desc="Internal and external trainers available to the organization"
            addLabel="Add Trainer" idPrefix="TRN" seed={TRAINERS}
            fields={[
              { key: "name", label: "Name", required: true },
              { key: "contact", label: "Contact", required: true, placeholder: "+91 ..." },
              { key: "email", label: "Email", required: true, placeholder: "name@example.com" },
              { key: "branch", label: "Branch", type: "select", options: ALL_BRANCHES, required: true },
              { key: "department", label: "Department", type: "select", options: DEPARTMENT_NAMES, required: true },
              { key: "experience", label: "Experience", placeholder: "e.g. 8 years" },
            ]}
          />
        </TabsContent>

        <TabsContent value="types" className="pt-4">
          <CrudSection
            icon={Tags} title="Training Type Master" desc="Categories used when scheduling trainings"
            addLabel="Add Training Type" idPrefix="TTP" seed={TRAINING_TYPES}
            fields={[
              { key: "name", label: "Name", required: true },
              { key: "branch", label: "Branch", type: "select", options: ALL_BRANCHES, required: true },
              { key: "department", label: "Department", type: "select", options: DEPARTMENT_NAMES, required: true },
              { key: "description", label: "Description", type: "textarea" },
            ]}
          />
        </TabsContent>

        <TabsContent value="trainings" className="pt-4">
          <CrudSection
            icon={CalendarRange} title="Trainings Master" desc="Scheduled and completed training programmes"
            addLabel="Add Training" idPrefix="TRG" seed={TRAININGS}
            fields={[
              { key: "title", label: "Title", required: true },
              { key: "type", label: "Training Type", type: "select", options: TRAINING_TYPE_NAMES, required: true },
              { key: "trainer", label: "Trainer", type: "select", options: TRAINER_NAMES, required: true },
              { key: "start", label: "Start Date", type: "date", required: true },
              { key: "end", label: "End Date", type: "date", required: true },
              { key: "status", label: "Status", type: "select", options: TRAINING_STATUSES, required: true, badge: true },
              { key: "branch", label: "Branch", type: "select", options: ALL_BRANCHES, required: true },
              { key: "location", label: "Location", placeholder: "Room / venue" },
            ]}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { Target, Layers, Flag, RefreshCw, ClipboardCheck, BadgeIndianRupee, UserCheck, ClipboardX } from "lucide-react";
import { PIPTab } from "@/components/performance/PIPTab";
import { AppraisalsTab } from "@/components/performance/AppraisalsTab";
import { ManagerReviewsTab } from "@/components/performance/ManagerReviewsTab";
import { Tabs, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { ScrollTabsList } from "@/components/shell/ScrollTabs";
import { CrudSection } from "@/components/shell/CrudSection";

import { EMPLOYEE_OPTIONS } from "@/lib/hr-data";
import {
  PERF_INDICATORS, INDICATOR_CATEGORY_ROWS, GOAL_TYPE_ROWS, REVIEW_CYCLE_ROWS, EMPLOYEE_REVIEW_ROWS,
  STATUSES, REVIEW_STATUSES, RATINGS, FREQUENCIES, INDICATOR_CATEGORIES, MEASUREMENT_UNITS, REVIEW_CYCLES,
} from "@/lib/performance-data";

export const Route = createFileRoute("/org/performance")({
  head: () => ({
    meta: [
      { title: "Performance — SeerHR" },
      { name: "description", content: "Performance indicators, categories, goal types, review cycles and employee reviews." },
      { property: "og:title", content: "Performance — SeerHR" },
      { property: "og:description", content: "Performance indicators, categories, goal types, review cycles and employee reviews." },
    ],
  }),
  component: PerformancePage,
});

const EMP_NAMES = EMPLOYEE_OPTIONS.map((e) => e.name);

function PerformancePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Target className="h-6 w-6 text-primary" /> Performance
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Define what good looks like, run review cycles and record employee ratings.
        </p>
      </div>

      <Tabs defaultValue="indicators">
        <ScrollTabsList>
          <TabsTrigger value="indicators"><Target className="h-4 w-4" /> Perf Indicator</TabsTrigger>
          <TabsTrigger value="categories"><Layers className="h-4 w-4" /> Indicator Category</TabsTrigger>
          <TabsTrigger value="goals"><Flag className="h-4 w-4" /> Goal Type</TabsTrigger>
          <TabsTrigger value="cycles"><RefreshCw className="h-4 w-4" /> Review Cycle</TabsTrigger>
          <TabsTrigger value="reviews"><ClipboardCheck className="h-4 w-4" /> Employee Review</TabsTrigger>
          <TabsTrigger value="manager"><UserCheck className="h-4 w-4" /> Manager Reviews</TabsTrigger>
          <TabsTrigger value="pip"><ClipboardX className="h-4 w-4" /> PIP</TabsTrigger>
          <TabsTrigger value="appraisals"><BadgeIndianRupee className="h-4 w-4" /> Appraisals</TabsTrigger>
        </ScrollTabsList>



        <TabsContent value="indicators" className="pt-4">
          <CrudSection
            icon={Target} title="Performance Indicators" desc="Measurable indicators used across review cycles"
            addLabel="Add Indicator" idPrefix="PI" seed={PERF_INDICATORS}
            fields={[
              { key: "name", label: "Name", required: true, placeholder: "e.g. Sprint Velocity" },
              { key: "category", label: "Category", type: "select", options: INDICATOR_CATEGORIES, required: true },
              { key: "unit", label: "Measurement Unit", type: "select", options: MEASUREMENT_UNITS, required: true },
              { key: "target", label: "Target Value", required: true, placeholder: "e.g. 38" },
              { key: "status", label: "Status", type: "select", options: STATUSES, required: true, badge: true },
              { key: "description", label: "Description", type: "textarea" },
            ]}
          />
        </TabsContent>

        <TabsContent value="categories" className="pt-4">
          <CrudSection
            icon={Layers} title="Indicator Categories" desc="Groupings for performance indicators"
            addLabel="Add Category" idPrefix="IC" seed={INDICATOR_CATEGORY_ROWS}
            fields={[
              { key: "name", label: "Name", required: true },
              { key: "status", label: "Status", type: "select", options: STATUSES, required: true, badge: true },
              { key: "description", label: "Description", type: "textarea" },
            ]}
          />
        </TabsContent>

        <TabsContent value="goals" className="pt-4">
          <CrudSection
            icon={Flag} title="Goal Types" desc="Types of goals employees and teams can be assigned"
            addLabel="Add Goal Type" idPrefix="GT" seed={GOAL_TYPE_ROWS}
            fields={[
              { key: "name", label: "Name", required: true },
              { key: "status", label: "Status", type: "select", options: STATUSES, required: true, badge: true },
              { key: "description", label: "Description", type: "textarea" },
            ]}
          />
        </TabsContent>

        <TabsContent value="cycles" className="pt-4">
          <CrudSection
            icon={RefreshCw} title="Review Cycles" desc="Cadence of performance conversations"
            addLabel="Add Review Cycle" idPrefix="RC" seed={REVIEW_CYCLE_ROWS}
            fields={[
              { key: "name", label: "Name", required: true },
              { key: "frequency", label: "Frequency", type: "select", options: FREQUENCIES, required: true },
              { key: "status", label: "Status", type: "select", options: STATUSES, required: true, badge: true },
              { key: "description", label: "Description", type: "textarea" },
            ]}
          />
        </TabsContent>

        <TabsContent value="reviews" className="pt-4">
          <CrudSection
            icon={ClipboardCheck} title="Employee Reviews" desc="Scheduled and completed reviews with ratings"
            addLabel="Add Review" idPrefix="ER" seed={EMPLOYEE_REVIEW_ROWS}
            fields={[
              { key: "employee", label: "Employee", type: "select", options: EMP_NAMES, required: true },
              { key: "reviewer", label: "Reviewer", type: "select", options: EMP_NAMES, required: true },
              { key: "cycle", label: "Review Cycle", type: "select", options: REVIEW_CYCLES, required: true },
              { key: "date", label: "Review Date", type: "date", required: true },
              { key: "status", label: "Status", type: "select", options: REVIEW_STATUSES, required: true, badge: true },
              { key: "rating", label: "Rating", type: "select", options: RATINGS },
            ]}
          />
        </TabsContent>

        <TabsContent value="manager" className="pt-4">
          <ManagerReviewsTab />
        </TabsContent>

        <TabsContent value="pip" className="pt-4">
          <PIPTab />
        </TabsContent>

        <TabsContent value="appraisals" className="pt-4">
          <AppraisalsTab />
        </TabsContent>

      </Tabs>
    </div>
  );
}

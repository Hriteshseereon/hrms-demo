import { createFileRoute } from "@tanstack/react-router";
import { ClipboardList } from "lucide-react";
import { CrudSection } from "@/components/shell/CrudSection";
import { ASSESSMENTS } from "@/lib/recruitment-data";

export const Route = createFileRoute("/org/recruitment/assessments")({
  head: () => ({
    meta: [
      { title: "Candidate Assessments — SeerHR Recruitment" },
      { name: "description", content: "Score candidates before or after interview rounds and record hiring recommendations." },
      { property: "og:title", content: "Candidate Assessments — SeerHR Recruitment" },
      { property: "og:description", content: "Score candidates and record hiring recommendations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AssessmentsPage,
});

function AssessmentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Candidate Assessment</h1>
        <p className="text-sm text-muted-foreground">Performance captured before or after each interview round.</p>
      </div>
      <CrudSection
        icon={ClipboardList} title="Assessments" desc="Scores, ratings and recommendations per round."
        addLabel="Add Assessment" idPrefix="ASM"
        fields={[
          { key: "candidate", label: "Candidate", required: true },
          { key: "round", label: "Interview Round", required: true },
          { key: "criteria", label: "Criteria", required: true },
          { key: "score", label: "Score (out of 10)", type: "number" },
          { key: "rating", label: "Rating", type: "select", options: ["Excellent", "Good", "Average", "Below Average"], badge: true },
          { key: "recommendation", label: "Recommendation", type: "select", options: ["Proceed", "Hold", "Reject"], badge: true },
          { key: "remarks", label: "Remarks", type: "textarea", full: true },
        ]}
        seed={ASSESSMENTS}
      />
    </div>
  );
}

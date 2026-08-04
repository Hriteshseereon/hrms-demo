import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock } from "lucide-react";
import { CrudSection } from "@/components/shell/CrudSection";
import { INTERVIEWS, INTERVIEW_TYPES } from "@/lib/recruitment-data";

export const Route = createFileRoute("/org/recruitment/interviews")({
  head: () => ({
    meta: [
      { title: "Interviews — SeerHR Recruitment" },
      { name: "description", content: "Schedule interviews, capture panel members, meeting links and feedback in one place." },
      { property: "og:title", content: "Interviews — SeerHR Recruitment" },
      { property: "og:description", content: "Schedule interviews and capture panel feedback." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: InterviewsPage,
});

function InterviewsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Interviews</h1>
        <p className="text-sm text-muted-foreground">Candidates scheduled or already interviewed, with panel feedback.</p>
      </div>
      <CrudSection
        icon={CalendarClock} title="Interviews" desc="Schedule and record interview outcomes."
        addLabel="Schedule Interview" idPrefix="INT"
        fields={[
          { key: "candidate", label: "Candidate", required: true },
          { key: "round", label: "Interview Round", required: true },
          { key: "type", label: "Interview Type", type: "select", options: INTERVIEW_TYPES, required: true, badge: true },
          { key: "scheduledAt", label: "Scheduled Date", type: "date", required: true },
          { key: "duration", label: "Duration", placeholder: "60 min" },
          { key: "location", label: "Location" },
          { key: "meetingLink", label: "Meeting Link", full: true },
          { key: "interviewers", label: "Interviewers", full: true, placeholder: "Comma separated" },
          { key: "feedback", label: "Feedback", type: "textarea", full: true },
        ]}
        seed={INTERVIEWS}
      />
    </div>
  );
}

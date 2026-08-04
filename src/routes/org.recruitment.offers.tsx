import { createFileRoute } from "@tanstack/react-router";
import { FileSignature } from "lucide-react";
import { CrudSection } from "@/components/shell/CrudSection";
import { OFFERS } from "@/lib/recruitment-data";

export const Route = createFileRoute("/org/recruitment/offers")({
  head: () => ({
    meta: [
      { title: "Offer Letters — SeerHR Recruitment" },
      { name: "description", content: "Create and track candidate offer letters with salary, bonus, benefits and validity." },
      { property: "og:title", content: "Offer Letters — SeerHR Recruitment" },
      { property: "og:description", content: "Create and track candidate offer letters." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OffersPage,
});

function OffersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Offer Letters</h1>
        <p className="text-sm text-muted-foreground">Issued offers and their current status.</p>
      </div>
      <CrudSection
        icon={FileSignature} title="Offer Letters" desc="Generated from the offer letter template."
        addLabel="Create Offer Letter" idPrefix="OFR"
        fields={[
          { key: "candidate", label: "Candidate Name", required: true },
          { key: "position", label: "Position", required: true },
          { key: "department", label: "Department" },
          { key: "salary", label: "Salary", required: true },
          { key: "bonus", label: "Bonus" },
          { key: "startDate", label: "Start Date", type: "date" },
          { key: "endDate", label: "End Date", type: "date" },
          { key: "expiryDate", label: "Offer Expiry Date", type: "date" },
          { key: "offerDate", label: "Offer Letter Date", type: "date" },
          { key: "status", label: "Status", type: "select", options: ["Draft", "Sent", "Accepted", "Declined"], required: true, badge: true },
          { key: "benefits", label: "Benefits", type: "textarea", full: true },
        ]}
        seed={OFFERS}
      />
    </div>
  );
}

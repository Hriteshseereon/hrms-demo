// Employee referrals — UI-only in-memory store shared by the Org Admin and Employee portals.
import { useSyncExternalStore } from "react";

export const REFERRAL_RELATIONS = ["Ex-colleague", "Friend", "Family", "College Batchmate", "Community"];
export const REFERRAL_STATUSES = ["New", "Interview Scheduled", "Hired", "Rejected"] as const;
export type ReferralStatus = (typeof REFERRAL_STATUSES)[number];

export type ReferralInterview = {
  round: string;
  type: string;
  date: string;
  time: string;
  interviewer: string;
};

export type Referral = {
  id: string;
  referredBy: string;
  referrerEmpId: string;
  candidate: string;
  email: string;
  phone: string;
  position: string;
  experience: string;
  relation: string;
  resume: string;
  notes: string;
  submittedOn: string;
  status: ReferralStatus;
  interview?: ReferralInterview;
};

const SEED: Referral[] = [
  {
    id: "REF-001", referredBy: "Ananya Sharma", referrerEmpId: "SRN-0142",
    candidate: "Nikhil Verma", email: "nikhil.verma@mail.com", phone: "+91 98860 44120",
    position: "Senior Engineer", experience: "5 yrs", relation: "Ex-colleague",
    resume: "nikhil-verma-cv.pdf", notes: "Strong React and Node background, worked with me at Zeta.",
    submittedOn: "2026-07-18", status: "Interview Scheduled",
    interview: { round: "Technical Round 1", type: "Video Call", date: "2026-08-06", time: "11:00", interviewer: "Arjun Kapoor" },
  },
  {
    id: "REF-002", referredBy: "Vikram Iyer", referrerEmpId: "SRN-0143",
    candidate: "Shreya Pillai", email: "shreya.p@mail.com", phone: "+91 90080 71234",
    position: "Account Executive", experience: "3 yrs", relation: "College Batchmate",
    resume: "shreya-pillai-cv.pdf", notes: "Consistent quota achiever in mid-market SaaS.",
    submittedOn: "2026-07-24", status: "New",
  },
  {
    id: "REF-003", referredBy: "Priya Nair", referrerEmpId: "SRN-0144",
    candidate: "Rahul Sinha", email: "rahul.sinha@mail.com", phone: "+91 99870 22119",
    position: "HR Business Partner", experience: "6 yrs", relation: "Friend",
    resume: "rahul-sinha-cv.pdf", notes: "Handled HRBP for a 900-person org.",
    submittedOn: "2026-07-10", status: "Hired",
  },
];

let referrals: Referral[] = [...SEED];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useReferrals() {
  return useSyncExternalStore(subscribe, () => referrals, () => referrals);
}

export function addReferral(r: Omit<Referral, "id" | "status" | "submittedOn">) {
  const id = `REF-${String(referrals.length + 1).padStart(3, "0")}`;
  referrals = [
    { ...r, id, status: "New", submittedOn: new Date().toISOString().slice(0, 10) },
    ...referrals,
  ];
  emit();
  return id;
}

export function scheduleReferralInterview(id: string, interview: ReferralInterview) {
  referrals = referrals.map((r) => (r.id === id ? { ...r, interview, status: "Interview Scheduled" } : r));
  emit();
}

export function setReferralStatus(id: string, status: ReferralStatus) {
  referrals = referrals.map((r) => (r.id === id ? { ...r, status } : r));
  emit();
}

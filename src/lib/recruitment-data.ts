// Recruitment module data layer (mock / in-memory)

export const JOB_TYPES = ["Full Time", "Part Time", "Contract", "Internship"];
export const CANDIDATE_SOURCES = ["Referral", "LinkedIn", "Naukri", "Career Portal", "Walk-in", "Agency"];
export const INTERVIEW_TYPES = ["Telephonic", "Video Call", "Face to Face", "Technical Test"];
export const PRIORITIES = ["Low", "Medium", "High", "Urgent"];
export const STATUSES = ["Active", "Inactive"];

export const PIPELINE_STAGES = [
  "Applied",
  "Screening",
  "Interview",
  "Assessment",
  "Offer",
  "Onboarding",
] as const;

export type PipelineStage = (typeof PIPELINE_STAGES)[number];

export type Candidate = {
  id: string;
  name: string;
  email: string;
  phone: string;
  jobType: string;
  source: string;
  position: string;
  currentCompany: string;
  experience: string;
  currentCtc: string;
  expectedCtc: string;
  skills: string;
  education: string;
  stage: PipelineStage;
};

export const SEED_CANDIDATES: Candidate[] = [
  { id: "CND-001", name: "Meera Raghavan", email: "meera.r@mail.com", phone: "+91 98450 11223", jobType: "Full Time", source: "LinkedIn", position: "Senior Engineer", currentCompany: "Zeta Labs", experience: "6 yrs", currentCtc: "₹ 18,00,000", expectedCtc: "₹ 24,00,000", skills: "React, Node, AWS", education: "B.Tech CSE, NIT Trichy", stage: "Interview" },
  { id: "CND-002", name: "Sahil Bhatia", email: "sahil.b@mail.com", phone: "+91 99201 88342", jobType: "Full Time", source: "Referral", position: "Account Executive", currentCompany: "Brightsell", experience: "4 yrs", currentCtc: "₹ 11,00,000", expectedCtc: "₹ 15,00,000", skills: "B2B Sales, CRM", education: "MBA, SIBM Pune", stage: "Screening" },
  { id: "CND-003", name: "Tanvi Sheth", email: "tanvi.s@mail.com", phone: "+91 90045 77120", jobType: "Contract", source: "Naukri", position: "Financial Analyst", currentCompany: "Kotak", experience: "3 yrs", currentCtc: "₹ 9,00,000", expectedCtc: "₹ 12,50,000", skills: "FP&A, Excel, SQL", education: "CA, ICAI", stage: "Applied" },
  { id: "CND-004", name: "Imran Qureshi", email: "imran.q@mail.com", phone: "+91 98111 40098", jobType: "Full Time", source: "Career Portal", position: "Ops Manager", currentCompany: "Delhivery", experience: "8 yrs", currentCtc: "₹ 21,00,000", expectedCtc: "₹ 28,00,000", skills: "Supply Chain, Lean", education: "B.E. Mech, DTU", stage: "Offer" },
];

export type JobLocation = {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal: string;
  remote: string;
  status: string;
};

export const JOB_LOCATIONS: JobLocation[] = [
  { id: "JL-001", name: "Bengaluru HQ", address: "Prestige Tech Park, Marathahalli", city: "Bengaluru", state: "Karnataka", country: "India", postal: "560103", remote: "No", status: "Active" },
  { id: "JL-002", name: "Mumbai BKC", address: "One BKC, Bandra East", city: "Mumbai", state: "Maharashtra", country: "India", postal: "400051", remote: "No", status: "Active" },
  { id: "JL-003", name: "Remote India", address: "Work from anywhere", city: "—", state: "—", country: "India", postal: "—", remote: "Yes", status: "Active" },
];

export type JobPosting = {
  id: string;
  title: string;
  jobType: string;
  location: string;
  branch: string;
  positions: string;
  priority: string;
  minExp: string;
  maxExp: string;
  minSalary: string;
  maxSalary: string;
  deadline: string;
  skills: string;
  description: string;
  portalUrl: string;
};

export const JOB_POSTINGS: JobPosting[] = [
  { id: "JP-1001", title: "Senior Frontend Engineer", jobType: "Full Time", location: "Bengaluru HQ", branch: "Whitefield", positions: "3", priority: "High", minExp: "5", maxExp: "9", minSalary: "1800000", maxSalary: "2600000", deadline: "2026-09-15", skills: "React, TypeScript, Tailwind", description: "Own the customer-facing web platform and mentor engineers.", portalUrl: "https://careers.seerhr.app/jobs/JP-1001" },
  { id: "JP-1002", title: "Enterprise Account Executive", jobType: "Full Time", location: "Mumbai BKC", branch: "BKC", positions: "2", priority: "Urgent", minExp: "4", maxExp: "8", minSalary: "1200000", maxSalary: "1800000", deadline: "2026-08-30", skills: "B2B SaaS, Negotiation", description: "Drive new logo acquisition across west India.", portalUrl: "https://careers.seerhr.app/jobs/JP-1002" },
];

export type InterviewRow = {
  id: string;
  candidate: string;
  round: string;
  type: string;
  scheduledAt: string;
  duration: string;
  location: string;
  meetingLink: string;
  interviewers: string;
  feedback: string;
};

export const INTERVIEWS: InterviewRow[] = [
  { id: "INT-001", candidate: "Meera Raghavan", round: "Technical Round 1", type: "Video Call", scheduledAt: "2026-08-04", duration: "60 min", location: "Google Meet", meetingLink: "https://meet.google.com/xyz-abcd", interviewers: "Arjun Kapoor, Priya Nair", feedback: "Strong on system design." },
  { id: "INT-002", candidate: "Sahil Bhatia", round: "HR Screening", type: "Telephonic", scheduledAt: "2026-08-02", duration: "30 min", location: "Phone", meetingLink: "—", interviewers: "Priya Nair", feedback: "Good communication, salary aligned." },
];

export type Assessment = {
  id: string;
  candidate: string;
  round: string;
  criteria: string;
  score: string;
  rating: string;
  recommendation: string;
  remarks: string;
};

export const ASSESSMENTS: Assessment[] = [
  { id: "ASM-001", candidate: "Meera Raghavan", round: "Technical Round 1", criteria: "Problem solving", score: "8", rating: "Excellent", recommendation: "Proceed", remarks: "Clear structured thinking." },
  { id: "ASM-002", candidate: "Sahil Bhatia", round: "HR Screening", criteria: "Culture fit", score: "6", rating: "Good", recommendation: "Proceed", remarks: "Needs a second sales round." },
];

export type Offer = {
  id: string;
  candidate: string;
  position: string;
  department: string;
  salary: string;
  bonus: string;
  startDate: string;
  endDate: string;
  expiryDate: string;
  offerDate: string;
  status: string;
  benefits: string;
};

export const OFFERS: Offer[] = [
  { id: "OFR-001", candidate: "Imran Qureshi", position: "Ops Manager", department: "Operations", salary: "₹ 27,00,000", bonus: "₹ 2,00,000", startDate: "2026-09-01", endDate: "—", expiryDate: "2026-08-15", offerDate: "2026-07-25", status: "Sent", benefits: "Health insurance, ESOP, Relocation" },
];

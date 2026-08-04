import { createFileRoute, redirect } from "@tanstack/react-router";

// Payroll and Payslips are one screen now — see /emp/payslips.
export const Route = createFileRoute("/emp/payroll")({
  beforeLoad: () => {
    throw redirect({ to: "/emp/payslips" });
  },
});

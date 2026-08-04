import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/emp/")({
  beforeLoad: () => {
    throw redirect({ to: "/emp/dashboard" });
  },
});

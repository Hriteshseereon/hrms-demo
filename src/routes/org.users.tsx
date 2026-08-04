import { createFileRoute, redirect } from "@tanstack/react-router";

/** Users now live inside the Roles & Permissions module. */
export const Route = createFileRoute("/org/users")({
  beforeLoad: () => {
    throw redirect({ to: "/org/roles" });
  },
});

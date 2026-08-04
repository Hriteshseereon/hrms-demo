import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/org/roles")({
  component: () => <Outlet />,
});

// Shared, UI-only store of organization users and their branch-scoped roles.
import { createStore } from "@/lib/store";
import { ORG_USERS, type OrgUserRecord } from "@/lib/rbac";

export const userStore = createStore<OrgUserRecord[]>(ORG_USERS.map((u) => ({ ...u })));

export const useOrgUsers = () => userStore.use();

export const addOrgUser = (name: string, email: string) =>
  userStore.set((list) => [
    ...list,
    {
      id: `USR-${String(list.length + 1).padStart(2, "0")}`,
      name,
      email,
      status: "Invited" as const,
      assignments: [],
    },
  ]);

export const updateOrgUser = (id: string, patch: Partial<OrgUserRecord>) =>
  userStore.set((list) => list.map((u) => (u.id === id ? { ...u, ...patch } : u)));

/** Grant a role to a user on a set of branches. */
export function grantRole(userId: string, role: string, branchIds: string[]) {
  userStore.set((list) =>
    list.map((u) => {
      if (u.id !== userId) return u;
      const assignments = [...u.assignments];
      branchIds.forEach((branchId) => {
        const existing = assignments.find((a) => a.branchId === branchId);
        if (existing) existing.roles = Array.from(new Set([...existing.roles, role]));
        else assignments.push({ branchId, roles: [role] });
      });
      return { ...u, assignments };
    }),
  );
}

/** Replace the full branch → roles map for a user. */
export const setUserAssignments = (userId: string, assignments: OrgUserRecord["assignments"]) =>
  updateOrgUser(userId, { assignments });

import { useSyncExternalStore } from "react";
import { EMPLOYEES, CURRENT_EMPLOYEE_ID, type Employee } from "@/lib/employee-directory";
import { useCurrentUser } from "@/lib/auth-session";

const KEY = "seerhr.emp.session";

let empId: string = CURRENT_EMPLOYEE_ID;
let avatar: string | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

if (typeof window !== "undefined") {
  const stored = window.localStorage.getItem(KEY);
  if (stored && EMPLOYEES.some((e) => e.id === stored)) empId = stored;
  avatar = window.localStorage.getItem(KEY + ".avatar");
}

export function signInEmployee(email: string) {
  const match = EMPLOYEES.find((e) => e.email.toLowerCase() === email.trim().toLowerCase());
  empId = match?.id ?? CURRENT_EMPLOYEE_ID;
  if (typeof window !== "undefined") window.localStorage.setItem(KEY, empId);
  emit();
  return empId;
}

export function setEmployeeAvatar(dataUrl: string) {
  avatar = dataUrl;
  if (typeof window !== "undefined") window.localStorage.setItem(KEY + ".avatar", dataUrl);
  emit();
}

const snapshot = () => empId;
const subscribe = (cb: () => void) => { subs.add(cb); return () => { subs.delete(cb); }; };

/**
 * The employee-portal identity follows the signed-in Seereon user so the
 * portal always shows the right person for the role that logged in.
 */
export function useCurrentEmployee(): Employee {
  const user = useCurrentUser();
  const fallbackId = useSyncExternalStore(subscribe, snapshot, () => CURRENT_EMPLOYEE_ID);
  return (
    EMPLOYEES.find((e) => e.id === user.id) ??
    EMPLOYEES.find((e) => e.id === fallbackId) ??
    EMPLOYEES[0]
  );
}

export function useEmployeeAvatar(): string | null {
  return useSyncExternalStore(subscribe, () => avatar, () => null);
}

import { useSyncExternalStore } from "react";

// Demo session store. The real deployment replaces signIn with the login
// response of POST /api/v1/auth/login and keeps the permission codes it returns;
// nothing else in the shell reads a token directly.
export type SessionStatus = "anonymous" | "authenticated";

export interface SessionUser {
  id: string;
  name: string;
  roles: string[];
  permissions: string[];
}

export interface SessionState {
  status: SessionStatus;
  user: SessionUser | null;
}

export type DemoAccountKey = "admin" | "viewer";

export const DEMO_ACCOUNTS: Record<DemoAccountKey, SessionUser> = {
  admin: {
    id: "u-admin-001",
    name: "空间管理员（演示）",
    roles: ["space_admin"],
    permissions: [
      "workbench:dashboard:read",
      "workbench:demo:read",
      "member:member:read",
    ],
  },
  viewer: {
    id: "u-viewer-001",
    name: "只读访客（演示）",
    roles: ["space_viewer"],
    permissions: ["workbench:dashboard:read"],
  },
};

let state: SessionState = { status: "anonymous", user: null };
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

export function getSession(): SessionState {
  return state;
}

export function subscribeSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function signIn(account: DemoAccountKey): SessionState {
  state = { status: "authenticated", user: DEMO_ACCOUNTS[account] };
  emit();
  return state;
}

export function signOut(): void {
  state = { status: "anonymous", user: null };
  emit();
}

export function resetSession(): void {
  signOut();
}

export function useSession(): SessionState {
  return useSyncExternalStore(subscribeSession, getSession, getSession);
}

export function usePermissions(): string[] {
  const session = useSession();
  return session.user?.permissions ?? [];
}

// The contract is "every required code must be held": one missing code is
// enough to deny the page. some() would let a partially authorised user in.
export function missingPermissions(
  required: readonly string[] | undefined,
  held: readonly string[],
): string[] {
  if (!required || required.length === 0) return [];
  const heldSet = new Set(held);
  return required.filter((code) => !heldSet.has(code));
}

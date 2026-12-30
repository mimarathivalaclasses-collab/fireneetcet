// In-memory Admin Bearer token storage (never persisted to localStorage or sessionStorage)
let adminBearerToken: string | null = null;
const ADMIN_AUTH_EVENT = "mimarathiwala_admin_auth_changed";

export function getAdminToken(): string | null {
  return adminBearerToken;
}

export function setAdminToken(token: string | null): void {
  adminBearerToken = token;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(ADMIN_AUTH_EVENT, { detail: { authenticated: Boolean(token) } }));
  }
}

export function getAdminAuthHeaders(): Record<string, string> {
  if (!adminBearerToken) return {};
  return { Authorization: `Bearer ${adminBearerToken}` };
}

export function onAdminAuthChange(callback: (authenticated: boolean) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (e: Event) => {
    const detail = (e as CustomEvent<{ authenticated: boolean }>).detail;
    callback(Boolean(detail?.authenticated));
  };
  window.addEventListener(ADMIN_AUTH_EVENT, handler);
  return () => window.removeEventListener(ADMIN_AUTH_EVENT, handler);
}

export interface AdminServerStatus {
  configured: boolean;
  source: "env" | "claimed" | "none";
  authenticated: boolean;
}

export async function fetchAdminStatus(): Promise<AdminServerStatus> {
  try {
    const res = await fetch("/api/admin/status", {
      headers: getAdminAuthHeaders(),
    });
    if (!res.ok) return { configured: true, source: "env", authenticated: false };
    return await res.json();
  } catch {
    return { configured: true, source: "env", authenticated: false };
  }
}

export async function loginAdminOnServer(passcode: string): Promise<{ ok: boolean; error?: string; token?: string }> {
  try {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.token) {
      return { ok: false, error: data?.error || "Invalid admin password." };
    }
    setAdminToken(data.token);
    return { ok: true, token: data.token };
  } catch {
    return { ok: false, error: "Could not reach server for admin sign-in." };
  }
}

export async function setupAdminOnServer(passcode: string): Promise<{ ok: boolean; error?: string; token?: string }> {
  try {
    const res = await fetch("/api/admin/setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.token) {
      return { ok: false, error: data?.error || "Could not complete admin setup." };
    }
    setAdminToken(data.token);
    return { ok: true, token: data.token };
  } catch {
    return { ok: false, error: "Could not reach server for admin setup." };
  }
}

export async function logoutAdminOnServer(): Promise<void> {
  const token = adminBearerToken;
  setAdminToken(null);
  if (!token) return;
  try {
    await fetch("/api/admin/logout", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {}
}

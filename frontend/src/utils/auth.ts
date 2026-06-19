// Tiny auth client + sync helpers. Local-first: token stored in @/src/utils/storage.
import { storage } from "@/src/utils/storage";

const BASE = process.env.EXPO_PUBLIC_BACKEND_URL ?? "";

const TOKEN_KEY = "ndp.auth.token";
const EMAIL_KEY = "ndp.auth.email";

export async function getToken(): Promise<string | null> {
  const t = await storage.getItem<string>(TOKEN_KEY, "");
  return t ? String(t) : null;
}

export async function getEmail(): Promise<string | null> {
  const e = await storage.getItem<string>(EMAIL_KEY, "");
  return e ? String(e) : null;
}

async function setAuth(token: string, email: string) {
  await storage.setItem(TOKEN_KEY, token);
  await storage.setItem(EMAIL_KEY, email);
}

export async function signOut() {
  await storage.removeItem(TOKEN_KEY);
  await storage.removeItem(EMAIL_KEY);
}

async function api(path: string, init?: RequestInit): Promise<any> {
  const res = await fetch(`${BASE}/api${path}`, {
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  let body: any = null;
  try { body = await res.json(); } catch { /* noop */ }
  if (!res.ok) {
    const msg = body?.detail || `Request failed (${res.status})`;
    throw new Error(typeof msg === "string" ? msg : JSON.stringify(msg));
  }
  return body;
}

export async function register(email: string, password: string): Promise<{ token: string; email: string }> {
  const out = await api("/auth/register", { method: "POST", body: JSON.stringify({ email, password }) });
  await setAuth(out.token, out.email);
  return out;
}

export async function login(email: string, password: string): Promise<{ token: string; email: string }> {
  const out = await api("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
  await setAuth(out.token, out.email);
  return out;
}

async function authedRequest(path: string, init?: RequestInit) {
  const token = await getToken();
  if (!token) throw new Error("Not signed in");
  return api(path, { ...init, headers: { Authorization: `Bearer ${token}`, ...(init?.headers ?? {}) } });
}

export async function pushSnapshot(data: any): Promise<{ updated_at: string }> {
  return authedRequest("/sync/push", { method: "POST", body: JSON.stringify({ data }) });
}

export async function pullSnapshot(): Promise<{ data: any; updated_at: string | null }> {
  return authedRequest("/sync/pull", { method: "GET" });
}

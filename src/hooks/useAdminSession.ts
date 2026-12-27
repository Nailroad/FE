"use client";

import { useMemo, useSyncExternalStore } from "react";

import type { AdminToken } from "@/types/adminApi";

const KEY = "nailroad-admin-session";
const EVENT = "nailroad-admin-session-change";
type AdminSession = { accessToken: string; expiresAt: number; id: string };

let memory: string | null = null;
function snapshot() {
  let raw = memory;
  try {
    raw = sessionStorage.getItem(KEY) ?? memory;
  } catch {}
  try {
    return raw && (JSON.parse(raw) as AdminSession).expiresAt > Date.now() ? raw : null;
  } catch {
    return null;
  }
}
function serverSnapshot() {
  return null;
}
function subscribe(listener: () => void) {
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
export function saveAdminSession(token: AdminToken) {
  memory = JSON.stringify({
    accessToken: token.accessToken,
    expiresAt: Date.now() + token.expiresInSeconds * 1000,
    id: crypto.randomUUID(),
  });
  try {
    sessionStorage.setItem(KEY, memory);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}
export function clearAdminSession(expectedToken?: string) {
  if (expectedToken) {
    const raw = snapshot();
    if (!raw || (JSON.parse(raw) as AdminSession).accessToken !== expectedToken) return;
  }
  memory = null;
  try {
    sessionStorage.removeItem(KEY);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}
export function useAdminSession() {
  const raw = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const session = useMemo(() => {
    try {
      return raw ? (JSON.parse(raw) as AdminSession) : null;
    } catch {
      return null;
    }
  }, [raw]);
  return session;
}

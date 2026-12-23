"use client";

import { useMemo, useSyncExternalStore } from "react";

import { type MatchReservation, mockReservations } from "@/mocks/matching";

const key = "nailroad:mock-matching-reservations";
const eventName = "nailroad:mock-matching-changed";
let fallback: string | undefined;

function snapshot() {
  if (fallback !== undefined) return fallback;
  try {
    return sessionStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

function subscribe(listener: () => void) {
  window.addEventListener(eventName, listener);
  return () => window.removeEventListener(eventName, listener);
}

function readOverrides(value: string): Record<string, MatchReservation> {
  try {
    return value ? JSON.parse(value) : {};
  } catch {
    return {};
  }
}

export function saveMockReservation(reservation: MatchReservation) {
  const previous = readOverrides(snapshot());
  const next = JSON.stringify({ ...previous, [reservation.id]: reservation });
  try {
    sessionStorage.setItem(key, next);
    fallback = undefined;
  } catch {
    fallback = next;
  }
  window.dispatchEvent(new Event(eventName));
}

export function useMockReservations() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "");
  return useMemo(() => {
    const overrides = readOverrides(raw);
    const mocked = Object.fromEntries(mockReservations.map((item) => [item.id, item]));
    return Object.values({ ...mocked, ...overrides });
  }, [raw]);
}

"use client";

import { useSyncExternalStore } from "react";

const STORAGE_PREFIX = "nailroad:treatment-reviewed:";
const CHANGE_EVENT = "nailroad:treatment-reviewed-change";
const sessionReviews = new Set<string>();

export function isTreatmentReviewed(id: string) {
  if (sessionReviews.has(id)) return true;

  try {
    return localStorage.getItem(STORAGE_PREFIX + id) === "true";
  } catch {
    return false;
  }
}

export function markTreatmentReviewed(id: string) {
  try {
    localStorage.setItem(STORAGE_PREFIX + id, "true");
  } catch {
    sessionReviews.add(id);
  }

  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  function handleStorage(event: StorageEvent) {
    if (event.key === null || event.key.startsWith(STORAGE_PREFIX)) onChange();
  }

  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", handleStorage);
  };
}

export function useReviewedTreatments(treatmentIds: string[]) {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => JSON.stringify(treatmentIds.filter(isTreatmentReviewed)),
    () => "[]",
  );

  return new Set<string>(JSON.parse(snapshot));
}

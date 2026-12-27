"use client";

import { useQuery } from "@tanstack/react-query";

import { ApiError } from "@/apis/client";
import { getEvent, getEvents } from "@/apis/event";

export function useEvents() {
  return useQuery({ queryKey: ["events", "list"], queryFn: getEvents });
}

export function useEvent(eventId: number) {
  return useQuery({
    queryKey: ["events", "detail", eventId],
    queryFn: () => getEvent(eventId),
    retry: (count, error) => !(error instanceof ApiError && error.status === 404) && count < 1,
  });
}

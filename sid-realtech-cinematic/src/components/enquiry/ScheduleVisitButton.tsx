"use client";

import { useEnquiry } from "./EnquiryContext";

export function ScheduleVisitButton({ label = "Schedule Visit", dark = false }: { label?: string; dark?: boolean }) {
  const { open } = useEnquiry();
  return (
    <button type="button" onClick={open} className={dark ? "btn-outline-dark" : "btn-outline"}>
      {label}
    </button>
  );
}

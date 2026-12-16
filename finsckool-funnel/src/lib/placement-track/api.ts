"use client";

import axios from "axios";

/**
 * Same contract as the live `publicApiClient` (axios, base https://api.finsckool.com/).
 * The base URL is configurable so QA never writes to the production CRM.
 */
export const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.finsckool.com/";
export const apiUrls = { createLead: "api/v1/lead/create" } as const;

export const publicApiClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 20_000,
  headers: { "Content-Type": "application/json" },
});

export interface LeadPayload {
  formTitle: string;
  sourceOfLead: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  highestQualification: string;
  collegeName: string;
  gender: string;
  fieldOfInterest: string;
}

export function createLead(payload: LeadPayload) {
  return publicApiClient.post(apiUrls.createLead, payload);
}

/** POST /api/placement-application — the existing Next.js route handler in the Finsckool app. */
export async function notifyPlacement(body: Record<string, unknown>, opts: { keepalive?: boolean } = {}) {
  const res = await fetch("/api/placement-application", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    keepalive: opts.keepalive,
  });
  if (!res.ok) throw new Error(`placement-application ${res.status}`);
  return res;
}

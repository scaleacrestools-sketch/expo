"use client";
import * as React from "react";
import { Phone, PhoneCall, Check, MessageCircle, CalendarDays, Play, Pause, Bell } from "lucide-react";
import { brand } from "@/config/brand";
import { buyer, qualificationFields, slots } from "@/data/demo-data";

export function Waveform({ active, bars = 18, className = "", color = "bg-purple" }: { active: boolean; bars?: number; className?: string; color?: string }) {
  return (
    <div className={`flex h-5 items-center gap-[2px] ${className}`} aria-hidden>
      {Array.from({ length: bars }).map((_, i) => (
        <span key={i} className={`wavebar w-[2px] rounded-full ${color} ${active ? "" : "paused"}`} style={{ height: `${40 + ((i * 37) % 60)}%` }} />
      ))}
    </div>
  );
}

export function Avatar({ initials = buyer.initials, size = 32, className = "" }: { initials?: string; size?: number; className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full bg-lavender-light font-medium text-purple-deep ${className}`} style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {initials}
    </span>
  );
}

/** Card 01 — AI Conversation */
export function CallCard({
  status = "connected",
  lines = 0,
  transcript,
  className = "",
  playing = true,
  onToggle,
}: {
  status?: "dialing" | "connected" | "ended";
  lines?: number;
  transcript: { speaker: "ai" | "buyer"; text: string }[];
  className?: string;
  playing?: boolean;
  onToggle?: () => void;
}) {
  return (
    <div className={`app-card app-card-float w-[300px] p-3.5 ${className}`} data-testid="call-card">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-purple text-white"><PhoneCall size={14} /></span>
          <div>
            <p className="text-[13px] font-medium leading-tight text-ink">{brand.agentName} — AI Voice Agent</p>
            <p className="t-micro text-ink-3">with {buyer.name}</p>
          </div>
        </div>
        <span className={`app-chip ${status === "connected" ? "green" : status === "dialing" ? "amber" : "grey"}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${status === "connected" ? "bg-success" : status === "dialing" ? "bg-warning" : "bg-ink-3"}`} />
          {status === "connected" ? "Connected" : status === "dialing" ? "Calling…" : "Call ended"}
        </span>
      </div>
      <div className="mt-3 flex items-center gap-3 rounded-[8px] bg-app px-3 py-2">
        <button type="button" onClick={onToggle} aria-label={playing ? "Pause call demo" : "Play call demo"} className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-white">
          {playing ? <Pause size={12} /> : <Play size={12} className="ml-0.5" />}
        </button>
        <Waveform active={status === "connected" && playing} className="flex-1" />
        <span className="t-micro tnum text-ink-3">{status === "connected" ? "00:14" : "00:00"}</span>
      </div>
      <ol className="mt-3 space-y-1.5 min-h-[92px]" aria-live="polite">
        {transcript.slice(0, lines).map((l, i) => (
          <li key={i} className={`flex gap-2 text-[12.5px] leading-snug ${l.speaker === "ai" ? "text-ink" : "text-ink-2"}`} style={{ animation: "fadeUp 420ms ease-out" }}>
            <span className={`mt-[3px] text-[10px] font-semibold uppercase ${l.speaker === "ai" ? "text-purple" : "text-ink-3"}`}>{l.speaker === "ai" ? "AI" : "RM"}</span>
            <span>{l.text}</span>
          </li>
        ))}
      </ol>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}

/** Card 02 — Buyer Qualification */
export function QualificationCard({ filled = 0, className = "", title = "Buyer qualification" }: { filled?: number; className?: string; title?: string }) {
  return (
    <div className={`app-card app-card-float w-[264px] p-3.5 ${className}`} data-testid="qualification-card">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-medium text-ink">{title}</p>
        <span className="t-micro tnum text-ink-3">{Math.min(filled, qualificationFields.length)}/{qualificationFields.length}</span>
      </div>
      <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-app-2">
        <div className="h-full rounded-full bg-purple transition-[width] duration-700 ease-out" style={{ width: `${(Math.min(filled, qualificationFields.length) / qualificationFields.length) * 100}%` }} />
      </div>
      <ul className="mt-3 space-y-1.5">
        {qualificationFields.map((f, i) => {
          const done = i < filled;
          return (
            <li key={f.key} className="flex items-center justify-between text-[12.5px]">
              <span className="text-ink-2">{f.label}</span>
              <span className={`flex items-center gap-1.5 font-medium transition-all duration-500 ${done ? "text-ink opacity-100" : "text-ink-3 opacity-60"}`}>
                {done ? (<><Check size={12} className="text-success" />{f.value}</>) : <span className="h-2 w-16 rounded-full bg-app-2" />}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Card 03 — Site Visit */
export function SiteVisitCard({ stage = 0, className = "" }: { stage?: 0 | 1 | 2 | 3; className?: string }) {
  // 0 slots, 1 selected, 2 confirmed, 3 whatsapp preview
  return (
    <div className={`app-card app-card-float w-[284px] p-3.5 ${className}`} data-testid="site-visit-card">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-[13px] font-medium text-ink"><CalendarDays size={14} className="text-purple" /> Site visit</p>
        <span className={`app-chip ${stage >= 2 ? "green" : "purple"}`}>{stage >= 2 ? "Confirmed" : "Available slots"}</span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-1.5">
        {slots.map((s, di) =>
          s.times.map((t, ti) => {
            const sel = stage >= 1 && di === 1 && ti === 0;
            return (
              <div key={`${di}-${ti}`} className={`rounded-[7px] border px-1.5 py-1.5 text-center transition-colors duration-400 ${sel ? "border-purple bg-lavender-light" : "border-line"}`}>
                <p className="t-micro text-ink-3">{s.day} {s.date}</p>
                <p className={`text-[11.5px] font-medium ${sel ? "text-purple-deep" : "text-ink"}`}>{t}</p>
              </div>
            );
          }),
        )}
      </div>
      {stage >= 3 ? (
        <div className="mt-3 rounded-[10px] border border-[#cfeedd] bg-[#f1fbf5] p-2.5" style={{ animation: "fadeUp 420ms ease-out" }}>
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#0f6b3a]"><MessageCircle size={12} /> WhatsApp confirmation</p>
          <p className="mt-1 text-[12px] leading-snug text-ink">Hi Rohan, your site visit at Skyline Residences is confirmed for Sat 13, 11:00 AM. Location and brochure attached. — {brand.agentName}</p>
        </div>
      ) : (
        <p className={`mt-3 text-[12px] transition-opacity ${stage >= 2 ? "text-ink" : "text-ink-3"}`}>
          {stage >= 2 ? "Sat 13 · 11:00 AM confirmed · Sales team notified" : stage >= 1 ? "Selecting Sat 13 · 11:00 AM…" : "Checking calendar availability…"}
        </p>
      )}
    </div>
  );
}

export function NotificationCard({ title = "New property enquiry", body = `${buyer.name} · ${buyer.project} · via ${buyer.source}`, className = "", icon }: { title?: string; body?: string; className?: string; icon?: React.ReactNode }) {
  return (
    <div className={`app-card app-card-float flex w-[280px] items-start gap-3 p-3 ${className}`} data-testid="notification-card">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-lavender-light text-purple">{icon ?? <Bell size={15} />}</span>
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-ink">{title}</p>
        <p className="t-micro truncate text-ink-2">{body}</p>
      </div>
      <span className="t-micro ml-auto shrink-0 text-ink-3">now</span>
    </div>
  );
}

export function PhoneGlyph({ className = "" }: { className?: string }) {
  return <Phone size={14} className={className} />;
}

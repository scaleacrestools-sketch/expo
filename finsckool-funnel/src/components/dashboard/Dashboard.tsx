"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  FileText,
  Headphones,
  Inbox,
  Laptop,
  LifeBuoy,
  Linkedin,
  LogOut,
  MessageCircle,
  PartyPopper,
  Pencil,
  Sparkles,
  Ticket as TicketIcon,
  UserRound,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Select, inputClass } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Stepper } from "@/components/ui/Stepper";
import { useToast } from "@/components/ui/Toast";
import { notifyPlacement } from "@/lib/placement-track/api";
import { sourceUrl } from "@/lib/placement-track/attribution";
import { EVENTS, track } from "@/lib/placement-track/analytics";
import { ADMISSION_STAGES, CONTACT, PT_APPLY_PATH, PT_FEE, PT_NAME, PT_PATH, REVIEW_WINDOW_MS, SUPPORT_CATEGORIES, formatINR } from "@/lib/placement-track/config";
import { SLOT_GROUPS, formatDateTime, nextSlotDays } from "@/lib/placement-track/slots";
import { APPLICATION_KEY, PREFILL_KEY, readJSON, removeKey, writeJSON, type ApplicationRecord, type Ticket } from "@/lib/placement-track/storage";

type View = "home" | "profile" | "application" | "refer" | "tickets";

/** Same as the live portal: events go to /api/placement-application; failures are logged, not shown. */
async function notify(type: string, data: Record<string, unknown>) {
  try {
    await notifyPlacement({ type, ...data, sourceUrl: sourceUrl() });
  } catch (e) {
    console.error("Portal notify failed", e);
  }
}

const trackUrl = () => `${window.location.origin}${PT_PATH}`;

export function Dashboard() {
  const router = useRouter();
  const [app, setApp] = useState<ApplicationRecord | null>(null);
  const [view, setView] = useState<View>("home");
  const [menu, setMenu] = useState(false);
  const [ticketOpen, setTicketOpen] = useState<null | { category?: string; title?: string }>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const a = readJSON<ApplicationRecord>(APPLICATION_KEY, {});
    if (!a.submittedAt) {
      router.replace(PT_APPLY_PATH);
      return;
    }
    if (new URLSearchParams(window.location.search).get("result") === "selected" && a.result !== "selected") {
      a.result = "selected";
      writeJSON(APPLICATION_KEY, a);
    }
    setApp(a);
    const onDown = (e: MouseEvent) => menuRef.current && !menuRef.current.contains(e.target as Node) && setMenu(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [router]);

  const save = (next: ApplicationRecord) => {
    writeJSON(APPLICATION_KEY, next);
    setApp(next);
  };

  if (!app)
    return (
      <div className="min-h-dvh bg-cream-200" aria-busy="true">
        <div className="h-16 border-b border-black/[0.06] bg-white" />
        <div className="container-x grid gap-6 py-8 lg:grid-cols-[1fr_1.3fr]">
          <div className="h-64 animate-pulse rounded-[1.5rem] bg-white/70" />
          <div className="h-96 animate-pulse rounded-[1.5rem] bg-white/70" />
        </div>
        <span className="sr-only">Loading your portal…</span>
      </div>
    );

  const first = app.name || app.fullName?.split(/\s+/)[0] || "there";
  const initials = (app.fullName || first)
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const stage = app.slot ? 2 : 1;
  const go = (v: View) => {
    setView(v);
    setMenu(false);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="min-h-dvh bg-cream-200 pb-28 text-ink-900">
      <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/95 backdrop-blur">
        <div className="container-x flex h-16 items-center justify-between gap-3">
          <button type="button" onClick={() => go("home")} className="flex min-w-0 items-center gap-3 text-left" aria-label="Dashboard home">
            <span className="inline-flex shrink-0 items-center rounded-[10px] bg-ink-900 px-2.5 py-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/image/logo.webp" alt="Finsckool" width={100} height={29} className="h-6 w-auto" />
            </span>
            <span className="hidden min-w-0 sm:block">
              <span className="block truncate text-sm font-bold">{PT_NAME}</span>
              <span className="block text-[11px] text-ink-500">Admissions portal</span>
            </span>
          </button>
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenu((m) => !m)}
              aria-label="Open my account menu"
              aria-expanded={menu}
              aria-controls="account-menu"
              className="flex items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-2.5 transition hover:border-ink-900/30"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-gold-300 to-gold-600 text-xs font-bold text-ink-950">{initials}</span>
              <ChevronDown className={`h-4 w-4 text-ink-500 transition ${menu ? "rotate-180" : ""}`} aria-hidden />
            </button>
            {menu && (
              <div id="account-menu" className="absolute right-0 top-12 w-72 animate-sheet overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_24px_60px_-20px_rgb(0_0_0/0.3)]">
                <div className="border-b border-line-soft bg-cream-100 p-4">
                  <p className="font-semibold">{app.fullName || first}</p>
                  {app.email && <p className="truncate text-xs text-ink-500">{app.email}</p>}
                  {app.phone && <p className="text-xs text-ink-500 tabular">+91 {app.phone}</p>}
                </div>
                <nav className="py-1" aria-label="Account">
                  {(
                    [
                      ["profile", UserRound, "My Profile"],
                      ["application", FileText, "My Application"],
                      ["refer", Users, "Refer a Friend"],
                      ["tickets", TicketIcon, "My Tickets"],
                    ] as const
                  ).map(([v, Icon, label]) => (
                    <button key={v} type="button" onClick={() => go(v)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-cream-100">
                      <Icon className="h-4 w-4 text-gold-700" aria-hidden /> {label}
                    </button>
                  ))}
                </nav>
                <button
                  type="button"
                  onClick={() => {
                    removeKey(APPLICATION_KEY);
                    removeKey(PREFILL_KEY);
                    router.push(PT_PATH);
                  }}
                  className="flex w-full items-center gap-3 border-t border-line-soft px-4 py-3 text-left text-sm font-medium text-danger-600 hover:bg-danger-50"
                >
                  <LogOut className="h-4 w-4" aria-hidden /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main id="main">
        {view === "home" && (
          <>
            <div className="border-b border-black/[0.06] bg-white">
              <div className="container-x py-4">
                <Stepper steps={ADMISSION_STAGES} current={stage} />
              </div>
            </div>
            <Home app={app} first={first} save={save} openTicket={() => setTicketOpen({})} />
          </>
        )}
        {view === "profile" && <Profile app={app} save={save} back={() => go("home")} requestUpdate={() => setTicketOpen({ category: "Application", title: "Please update my contact details" })} />}
        {view === "application" && <ApplicationView app={app} back={() => go("home")} />}
        {view === "refer" && <Refer back={() => go("home")} />}
        {view === "tickets" && <Tickets app={app} back={() => go("home")} open={() => setTicketOpen({})} />}
      </main>

      <button
        type="button"
        onClick={() => setTicketOpen({})}
        className="fixed bottom-5 right-4 z-30 hidden h-12 items-center gap-2 rounded-full bg-ink-900 px-5 text-sm font-semibold text-gold-300 shadow-[0_14px_34px_-10px_rgb(0_0_0/0.5)] transition hover:bg-ink-950 sm:right-6 lg:inline-flex"
      >
        <Headphones className="h-4 w-4" aria-hidden /> Support
      </button>

      <TicketModal
        open={!!ticketOpen}
        preset={ticketOpen ?? {}}
        app={app}
        save={save}
        close={() => setTicketOpen(null)}
        seeAll={() => {
          setTicketOpen(null);
          go("tickets");
        }}
      />
    </div>
  );
}

/* ================================= HOME ================================= */

function Home({ app, first, save, openTicket }: { app: ApplicationRecord; first: string; save: (a: ApplicationRecord) => void; openTicket: () => void }) {
  const selected = app.result === "selected";
  const banner = app.slot
    ? { tone: "ok", icon: CalendarCheck, title: <>Your mentor call is booked, {first}</>, body: <>{app.slot.date} at {app.slot.time} (IST)</> }
    : selected
      ? { tone: "ok", icon: PartyPopper, title: <>Congratulations {first},</>, body: <>Your application is shortlisted. Book your 1:1 mentor review call.</> }
      : {
          tone: "wait",
          icon: Clock,
          title: <>Application submitted, {first}</>,
          body: (
            <>
              Under review. You will hear from us by <strong className="font-semibold">{formatDateTime((app.submittedAt || 0) + REVIEW_WINDOW_MS)}</strong>.
            </>
          ),
        };
  const B = banner.icon;

  return (
    <>
      <div className={`border-b ${banner.tone === "ok" ? "border-success-600/15 bg-success-50" : "border-gold-500/20 bg-gold-50"}`}>
        <div className="container-x flex items-start gap-3 py-5 sm:items-center">
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${banner.tone === "ok" ? "bg-success-600 text-white" : "bg-gold-500 text-ink-950"}`}>
            <B className="h-5 w-5" aria-hidden />
          </span>
          <div role="status">
            <p className="text-lg font-semibold leading-tight">{banner.title}</p>
            <p className="mt-0.5 text-sm text-ink-600">{banner.body}</p>
          </div>
        </div>
      </div>

      <div className="container-x grid gap-6 py-6 sm:py-8 lg:grid-cols-[1fr_1.35fr] lg:items-start">
        <div className="order-2 space-y-4 lg:order-1">
          <ShareCard />
          <ReferCard />
          <div className="on-dark rounded-[var(--radius-card)] bg-ink-950 p-6 text-white">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300">Program fee</p>
            <p className="mt-2 flex items-baseline gap-2 tabular">
              <span className="text-[34px] font-bold tracking-tight">₹{formatINR(PT_FEE)}</span>
              <span className="text-sm font-semibold text-gold-300">+ GST</span>
            </p>
            <p className="mt-1 text-sm text-white/65">One-time payment or 6-month EMI. EMI needs a credit score of 680+.</p>
            {app.lowScore && (
              <p className="mt-4 rounded-xl border border-gold-300/30 bg-gold-300/10 p-3 text-sm text-gold-200">Your credit score is below 680, so EMI is not available for you.</p>
            )}
          </div>
          <button type="button" onClick={openTicket} className="flex w-full items-center gap-3 rounded-[var(--radius-card)] border border-line bg-white p-5 text-left transition hover:border-ink-900/25">
            <LifeBuoy className="h-5 w-5 shrink-0 text-gold-700" aria-hidden />
            <span className="flex-1">
              <span className="block font-semibold">Questions about your application?</span>
              <span className="block text-sm text-ink-500">Raise a ticket — we reply on WhatsApp.</span>
            </span>
            <ArrowRight className="h-4 w-4 text-ink-400" aria-hidden />
          </button>
        </div>

        <div className="order-1 lg:order-2">
          {app.slot ? (
            <Booked app={app} save={save} />
          ) : selected ? (
            <SlotPicker app={app} first={first} save={save} />
          ) : (
            <UnderReview />
          )}
        </div>
      </div>
    </>
  );
}

function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-card ${className}`}>{children}</section>;
}

function UnderReview() {
  const steps = [
    { t: "Application review", b: "Within 48 hours of submitting.", done: false, current: true },
    { t: "Mentor review call", b: "30 minutes, one-to-one. No entrance test." },
    { t: "Honest verdict + custom plan", b: "You hear exactly where you stand." },
    { t: "Enrol", b: `₹${formatINR(PT_FEE)} + GST, one-time or 6-month EMI.` },
  ];
  return (
    <Panel>
      <div className="border-b border-line-soft bg-gradient-to-b from-gold-50 to-white p-6 sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-gold-800 ring-1 ring-gold-500/30">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold-500 motion-reduce:animate-none" aria-hidden /> Under review
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-[28px]">Your application is with our admissions team</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-600">
          Every application is read by a person. If you are shortlisted, we WhatsApp you a link to book your 1:1 mentor review call.
        </p>
      </div>
      <ol className="p-6 sm:p-8">
        {steps.map((s, i) => (
          <li key={s.t} className="relative flex gap-4 pb-6 last:pb-0">
            {i < steps.length - 1 && <span className="absolute left-[15px] top-8 h-[calc(100%-2rem)] w-px bg-line" aria-hidden />}
            <span
              className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular ${
                s.current ? "bg-ink-900 text-gold-300 ring-4 ring-gold-500/20" : "bg-cream-200 text-ink-500"
              }`}
            >
              {i + 1}
            </span>
            <div className="pt-1">
              <p className="font-semibold">
                {s.t}
                {s.current && <span className="sr-only"> (current)</span>}
              </p>
              <p className="mt-0.5 text-sm text-ink-500">{s.b}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="border-t border-line-soft bg-cream-100 p-6 sm:px-8">
        <BeforeCall />
      </div>
    </Panel>
  );
}

function BeforeCall() {
  return (
    <div>
      <p className="text-sm font-semibold">Before your mentor call</p>
      <ul className="mt-3 space-y-2 text-sm text-ink-600">
        {[
          { i: FileText, t: "Keep your CV and any models or reports you have built ready." },
          { i: Laptop, t: "Sit in a quiet place with a laptop and a stable connection." },
          { i: Sparkles, t: "Be honest about your goals. That is how we build the right plan." },
        ].map(({ i: I, t }) => (
          <li key={t} className="flex gap-2.5">
            <I className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" aria-hidden />
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

function SlotPicker({ app, first, save }: { app: ApplicationRecord; first: string; save: (a: ApplicationRecord) => void }) {
  const toast = useToast();
  const days = useMemo(() => nextSlotDays(), []);
  const [day, setDay] = useState(days[0].key);
  const [time, setTime] = useState("");
  const [busy, setBusy] = useState(false);
  const dayObj = days.find((d) => d.key === day)!;

  const book = async () => {
    if (!time || busy) return;
    setBusy(true);
    const slot = { date: day, time, bookedAt: Date.now() };
    await notify("slot-booking", { name: app.fullName || first, phone: app.phone, email: app.email, date: day, time });
    save({ ...app, slot });
    setBusy(false);
    track(EVENTS.slotBooked, { weekday: dayObj.dow, time });
    toast.success("Your call is booked");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Panel>
      <div className="border-b border-line-soft bg-gradient-to-b from-gold-50 to-white p-6 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">Choose your mentor review call slot</h1>
        <p className="mt-1 text-[15px] text-ink-600">Select a 30-minute time slot. All times are in India Standard Time (IST).</p>
        <div className="mt-5 rounded-2xl border border-line bg-white p-4">
          <p className="text-sm font-semibold">What to expect on the call</p>
          <ul className="mt-2 space-y-1.5 text-sm text-ink-600">
            <li>
              <strong className="font-semibold text-ink-900">Your fit</strong>: your background, the finance you have learned and your goals.
            </li>
            <li>
              <strong className="font-semibold text-ink-900">Your gaps</strong>: an honest read on modelling, valuation and interview readiness.
            </li>
            <li>
              <strong className="font-semibold text-ink-900">Next steps</strong>: your custom plan, the fee and how to confirm your seat.
            </li>
          </ul>
        </div>
      </div>
      <div className="p-6 sm:p-8">
        <fieldset>
          <legend className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-500">Date</legend>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {days.map((d) => {
              const on = d.key === day;
              return (
                <label
                  key={d.key}
                  className={`flex cursor-pointer flex-col items-center rounded-xl border py-2.5 transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-gold-500/30 ${
                    on ? "border-ink-900 bg-ink-900 text-gold-300" : "border-line bg-white hover:border-gold-600"
                  }`}
                >
                  <input type="radio" name="slot-day" value={d.key} checked={on} onChange={() => setDay(d.key)} className="sr-only" />
                  <span className={`text-xs ${on ? "text-gold-300/80" : "text-ink-500"}`}>{d.dow}</span>
                  <span className="text-[15px] font-semibold tabular">{d.label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <fieldset className="mt-6">
          <legend className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-500">Time (IST)</legend>
          <div className="mt-3 space-y-4">
            {SLOT_GROUPS.map((g) => (
              <div key={g.label}>
                <p className="mb-2 text-xs font-medium text-ink-500">{g.label}</p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {g.times.map((t) => {
                    const on = t === time;
                    return (
                      <label
                        key={t}
                        className={`flex h-11 cursor-pointer items-center justify-center rounded-xl border text-sm font-medium tabular transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-gold-500/30 ${
                          on ? "border-ink-900 bg-ink-900 text-gold-300" : "border-line bg-white text-ink-600 hover:border-gold-600 hover:text-ink-900"
                        }`}
                      >
                        <input type="radio" name="slot-time" value={t} checked={on} onChange={() => setTime(t)} className="sr-only" />
                        {t}
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="sticky bottom-0 border-t border-line-soft bg-white/95 p-4 backdrop-blur sm:px-8">
        <Button variant="gold" size="lg" className="w-full" disabled={!time || busy} loading={busy} onClick={book} iconRight={<ArrowRight className="h-4 w-4" aria-hidden />}>
          {time ? `Book ${dayObj.dow}, ${dayObj.label} · ${time}` : "Select a time slot"}
        </Button>
      </div>
    </Panel>
  );
}

function Booked({ app, save }: { app: ApplicationRecord; save: (a: ApplicationRecord) => void }) {
  return (
    <Panel>
      <div className="p-6 text-center sm:p-10">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-50 text-success-600">
          <CheckCircle2 className="h-7 w-7" aria-hidden />
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-[28px]">You are all set</h1>
        <p className="mx-auto mt-2 max-w-md text-[15px] text-ink-600">A Finsckool mentor will call you on WhatsApp on</p>
        <p className="mx-auto mt-4 inline-flex items-center gap-2 rounded-2xl border border-line bg-cream-100 px-5 py-3 text-lg font-semibold">
          <CalendarClock className="h-5 w-5 text-gold-700" aria-hidden />
          {app.slot!.date} at {app.slot!.time} <span className="text-sm font-medium text-ink-500">IST</span>
        </p>
        <div className="mx-auto mt-6 max-w-md rounded-2xl border border-line bg-cream-100 p-5 text-left">
          <BeforeCall />
        </div>
        <button
          type="button"
          onClick={() => save({ ...app, slot: undefined })}
          className="mt-6 text-sm font-semibold text-gold-700 underline decoration-gold-500/60 underline-offset-4 hover:decoration-gold-700"
        >
          Choose a different slot
        </button>
      </div>
    </Panel>
  );
}

/* ================================= SHARE / REFER ================================= */

function ShareCard() {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[var(--radius-card)] border border-line bg-white p-5">
      <div>
        <p className="font-semibold">Share this milestone</p>
        <p className="text-sm text-ink-500">Tell your network you have applied.</p>
      </div>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(typeof window !== "undefined" ? trackUrl() : "")}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track(EVENTS.referralShare, { channel: "linkedin" })}
        className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-linkedin px-4 text-sm font-semibold text-white"
      >
        <Linkedin className="h-4 w-4" aria-hidden /> LinkedIn
      </a>
    </div>
  );
}

function ShareButtons() {
  const toast = useToast();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(trackUrl());
      toast.success("Link copied");
      track(EVENTS.referralShare, { channel: "copy" });
    } catch {
      toast.error("Could not copy the link");
    }
  };
  const text = () =>
    `I just applied to Finsckool's Finance Career Advancement & Placement Track. No course to buy first: you apply, a mentor reviews your profile, then you decide. ${trackUrl()}`;
  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={typeof window !== "undefined" ? `https://wa.me/?text=${encodeURIComponent(text())}` : "https://wa.me/"}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track(EVENTS.referralShare, { channel: "whatsapp" })}
        className="inline-flex h-10 items-center gap-2 rounded-full bg-whatsapp px-4 text-sm font-semibold text-white"
      >
        <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
      </a>
      <button type="button" onClick={copy} className="inline-flex h-10 items-center gap-2 rounded-full border border-ink-900/15 bg-white px-4 text-sm font-semibold">
        <Copy className="h-4 w-4" aria-hidden /> Copy link
      </button>
    </div>
  );
}

function ReferCard() {
  return (
    <div className="rounded-[var(--radius-card)] border border-line bg-white p-5">
      <p className="font-semibold">Know someone who belongs here?</p>
      <p className="mt-1 text-sm text-ink-500">Good people make great cohorts. Share the track with a friend in finance.</p>
      <div className="mt-4">
        <ShareButtons />
      </div>
    </div>
  );
}

/* ================================= SUB-PAGES ================================= */

function SubPage({ title, back, children }: { title: string; back: () => void; children: ReactNode }) {
  return (
    <div className="container-x max-w-3xl py-6 sm:py-10">
      <button type="button" onClick={back} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Back to dashboard
      </button>
      <Panel className="p-6 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <div className="mt-6">{children}</div>
      </Panel>
    </div>
  );
}

function Profile({ app, save, back, requestUpdate }: { app: ApplicationRecord; save: (a: ApplicationRecord) => void; back: () => void; requestUpdate: () => void }) {
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [v, setV] = useState({ fullName: app.fullName || "", email: app.email || "", phone: app.phone || "" });
  const valid = v.fullName.trim().length > 1 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim()) && /^[6-9]\d{9}$/.test(v.phone);
  if (editing)
    return (
      <SubPage title="My Profile" back={back}>
        <div className="grid gap-4">
          <Field id="p-name" label="Full name">
            <input id="p-name" className={inputClass()} value={v.fullName} onChange={(e) => setV({ ...v, fullName: e.target.value })} autoComplete="name" />
          </Field>
          <Field id="p-email" label="Email">
            <input id="p-email" type="email" className={inputClass()} value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} autoComplete="email" />
          </Field>
          <Field id="p-phone" label="Mobile (WhatsApp)" help="10-digit Indian mobile number">
            <input
              id="p-phone"
              className={inputClass(null, "tabular")}
              value={v.phone}
              inputMode="numeric"
              onChange={(e) => setV({ ...v, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })}
              aria-describedby="p-phone-help"
            />
          </Field>
          <div className="flex gap-2">
            <Button
              disabled={!valid}
              onClick={() => {
                save({ ...app, fullName: v.fullName.trim(), name: v.fullName.trim().split(/\s+/)[0], email: v.email.trim().toLowerCase(), phone: v.phone });
                setEditing(false);
                toast.success("Profile updated");
              }}
            >
              Save
            </Button>
            <Button variant="outline" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </SubPage>
    );
  return (
    <SubPage title="My Profile" back={back}>
      <dl className="divide-y divide-line-soft rounded-2xl border border-line">
        {[
          ["Name", app.fullName],
          ["Phone", app.phone ? `+91 ${app.phone}` : "-"],
          ["Email", app.email],
        ].map(([k, val]) => (
          <div key={k} className="flex gap-4 px-4 py-3.5 text-sm">
            <dt className="w-20 shrink-0 text-ink-500">{k}</dt>
            <dd className="min-w-0 break-words font-medium">{val || "-"}</dd>
          </div>
        ))}
      </dl>
      <Button variant="outline" className="mt-5" onClick={() => setEditing(true)} icon={<Pencil className="h-4 w-4" aria-hidden />}>
        Edit
      </Button>
      <p className="mt-5 rounded-xl bg-cream-100 p-4 text-sm text-ink-600">
        Edits here update your portal on this device. Changed your number or email?{" "}
        <button type="button" onClick={requestUpdate} className="font-semibold text-ink-900 underline decoration-gold-500 underline-offset-4">
          Tell the admissions team
        </button>{" "}
        so they contact you on the right one.
      </p>
    </SubPage>
  );
}

function ApplicationView({ app, back }: { app: ApplicationRecord; back: () => void }) {
  const status = app.slot ? "Mentor call booked" : app.result === "selected" ? "Book mentor call" : "Under review";
  return (
    <SubPage title="My Application" back={back}>
      <div className="rounded-2xl border border-line bg-cream-100 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-semibold">{PT_NAME}</p>
            <p className="text-sm text-ink-500">by Finsckool</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${app.slot || app.result ? "bg-success-50 text-success-600" : "bg-gold-100 text-gold-800"}`}>{status}</span>
        </div>
        <dl className="mt-5 grid gap-4 border-t border-line pt-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-ink-500">Submitted on</dt>
            <dd className="mt-0.5 font-medium">{app.submittedAt ? formatDateTime(app.submittedAt) : "-"}</dd>
          </div>
          <div>
            <dt className="text-ink-500">Mentor call</dt>
            <dd className="mt-0.5 font-medium">{app.slot ? `${app.slot.date}, ${app.slot.time} IST` : "Not booked yet"}</dd>
          </div>
        </dl>
      </div>
      <Button className="mt-5" onClick={back} iconRight={<ArrowRight className="h-4 w-4" aria-hidden />}>
        Go to dashboard
      </Button>
    </SubPage>
  );
}

function Refer({ back }: { back: () => void }) {
  return (
    <SubPage title="Refer a Friend" back={back}>
      <p className="text-lg font-semibold">Know someone who has learned finance but is still job hunting?</p>
      <p className="mt-1 text-ink-600">Send them the track. They apply free, and a mentor reviews their profile.</p>
      <ol className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          ["Share your link", "On WhatsApp or anywhere you like."],
          ["Your friend applies", "Free, about 10 minutes."],
          ["A mentor reviews them", "They get an honest verdict."],
        ].map(([t, b], i) => (
          <li key={t} className="rounded-2xl border border-line bg-cream-100 p-4">
            <span className="text-sm font-bold text-gold-700 tabular">0{i + 1}</span>
            <p className="mt-2 font-semibold">{t}</p>
            <p className="mt-0.5 text-sm text-ink-500">{b}</p>
          </li>
        ))}
      </ol>
      <div className="mt-6">
        <ShareButtons />
      </div>
    </SubPage>
  );
}

function Tickets({ app, back, open }: { app: ApplicationRecord; back: () => void; open: () => void }) {
  const [filter, setFilter] = useState<"All" | "Open" | "Resolved">("All");
  const list = (app.tickets || []).filter((t) => filter === "All" || t.status === filter);
  return (
    <SubPage title="Support Tickets" back={back}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-line bg-cream-100 p-1" role="group" aria-label="Filter tickets">
          {(["All", "Open", "Resolved"] as const).map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${filter === f ? "bg-ink-900 text-gold-300" : "text-ink-600 hover:text-ink-900"}`}
            >
              {f}
            </button>
          ))}
        </div>
        <Button size="sm" onClick={open}>
          Create ticket
        </Button>
      </div>
      {list.length ? (
        <ul className="mt-5 space-y-3">
          {list.map((t) => (
            <li key={t.id} className="rounded-2xl border border-line p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="font-semibold">{t.title}</p>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${t.status === "Open" ? "bg-gold-100 text-gold-800" : "bg-success-50 text-success-600"}`}>{t.status}</span>
              </div>
              {t.description && <p className="mt-1 text-sm text-ink-600">{t.description}</p>}
              <p className="mt-2 text-xs text-ink-500">
                {t.category} · {t.id} · {formatDateTime(t.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-line py-12 text-center">
          <Inbox className="h-8 w-8 text-ink-300" aria-hidden />
          <p className="mt-3 font-semibold">No tickets found</p>
          <p className="mt-1 text-sm text-ink-500">Your tickets will appear here once you create them.</p>
        </div>
      )}
      <p className="mt-5 text-xs text-ink-500">
        Replies come on WhatsApp. Urgent? Call <a href={CONTACT.phoneHref} className="font-semibold text-ink-900">{CONTACT.phoneDisplay}</a>.
      </p>
    </SubPage>
  );
}

function TicketModal({
  open,
  preset,
  app,
  save,
  close,
  seeAll,
}: {
  open: boolean;
  preset: { category?: string; title?: string };
  app: ApplicationRecord;
  save: (a: ApplicationRecord) => void;
  close: () => void;
  seeAll: () => void;
}) {
  const toast = useToast();
  const [v, setV] = useState({ category: "", title: "", description: "" });
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (open) setV({ category: preset.category ?? "", title: preset.title ?? "", description: "" });
  }, [open, preset.category, preset.title]);
  const valid = !!v.category && v.title.trim().length > 3;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    const t: Ticket = { id: `T${Date.now()}`, category: v.category, title: v.title.trim(), description: v.description.trim(), createdAt: Date.now(), status: "Open" };
    await notify("support-ticket", { name: app.fullName, phone: app.phone, email: app.email, ...t });
    save({ ...app, tickets: [t, ...(app.tickets || [])] });
    setBusy(false);
    track(EVENTS.ticketCreated, { category: v.category });
    toast.success("Ticket created. We will reply on WhatsApp.");
    seeAll();
  };

  return (
    <Modal open={open} onClose={close} title="Create Support Ticket" description="We reply on WhatsApp, usually within a working day.">
      <form onSubmit={submit} className="grid gap-4">
        <Field id="t-category" label="Category">
          <Select id="t-category" value={v.category} onChange={(e) => setV({ ...v, category: e.target.value })}>
            <option value="" disabled>
              Select your category
            </option>
            {SUPPORT_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </Field>
        <Field id="t-title" label="Title">
          <input id="t-title" className={inputClass()} placeholder="Enter ticket title here" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} />
        </Field>
        <Field id="t-desc" label="Description" optional>
          <textarea id="t-desc" rows={4} className={inputClass(null, "resize-y")} placeholder="Type your question here..." value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} />
        </Field>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={seeAll} className="text-sm font-semibold text-ink-600 underline underline-offset-4 hover:text-ink-900">
            My tickets
          </button>
          <Button type="submit" disabled={!valid || busy} loading={busy}>
            Create ticket
          </Button>
        </div>
      </form>
    </Modal>
  );
}


"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Check,
  ClipboardCheck,
  Clock,
  CloudCheck,
  Info,
  Pencil,
  Route,
  Users,
  Wallet,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ChoiceChips, Field, Scale, Select, describedBy, inputClass } from "@/components/ui/Field";
import { Stepper } from "@/components/ui/Stepper";
import { useToast } from "@/components/ui/Toast";
import { createLead, notifyPlacement } from "@/lib/placement-track/api";
import { sourceUrl, withAttribution } from "@/lib/placement-track/attribution";
import { EVENTS, track } from "@/lib/placement-track/analytics";
import {
  ADMISSION_STAGES,
  CONTACT,
  EMI_MIN_SCORE,
  PT_FEE,
  PT_FIELD_OF_INTEREST,
  PT_FORM_TITLE,
  PT_PATH,
  PT_PORTAL_PATH,
  REVIEW_WINDOW_MS,
  formatINR,
} from "@/lib/placement-track/config";
import { LOW_SCORE, SECTIONS, type Answers, type Question, answersByLabel, isVisible, progress, validate, wantsEmi } from "@/lib/placement-track/questions";
import { APPLICATION_KEY, DRAFT_KEY, PREFILL_KEY, readJSON, removeKey, writeJSON, type ApplicationRecord, type Draft, type Prefill } from "@/lib/placement-track/storage";

const HIGHLIGHTS = [
  { icon: ClipboardCheck, text: "Free to apply" },
  { icon: Route, text: "Custom plan per learner" },
  { icon: BriefcaseBusiness, text: "Placement focus, 3–4 months" },
  { icon: Users, text: "1:1 industry mentors" },
];

const sectionFromHash = () => {
  const m = typeof window !== "undefined" ? window.location.hash.match(/^#section-(\d)$/) : null;
  return m ? Math.min(Math.max(Number(m[1]) - 1, 0), SECTIONS.length - 1) : null;
};

export function ApplicationForm() {
  const router = useRouter();
  const toast = useToast();
  const [ready, setReady] = useState(false);
  const [section, setSection] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [remaining, setRemaining] = useState("");
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [prefilled, setPrefilled] = useState(false);
  const [editContact, setEditContact] = useState(false);
  const inFlight = useRef(false);
  const pushes = useRef(0);
  const cardTop = useRef<HTMLDivElement>(null);

  /* ---------- boot: redirect if submitted, restore draft/prefill, 48h window ---------- */
  useEffect(() => {
    const app = readJSON<ApplicationRecord>(APPLICATION_KEY, {});
    if (app.submittedAt) {
      router.replace(PT_PORTAL_PATH);
      return;
    }
    const startedAt = app.startedAt || Date.now();
    if (!app.startedAt) writeJSON(APPLICATION_KEY, { startedAt });
    const tick = () => {
      const left = Math.max(0, startedAt + REVIEW_WINDOW_MS - Date.now());
      setRemaining(`${Math.floor(left / 3_600_000)}h ${Math.floor((left % 3_600_000) / 60_000)}m`);
    };
    tick();
    const t = window.setInterval(tick, 30_000);

    const prefill = readJSON<Prefill | null>(PREFILL_KEY, null);
    const draft = readJSON<Draft | null>(DRAFT_KEY, null);
    let restored: Answers = {};
    if (prefill) restored = { ...prefill };
    if (draft?.answers) restored = { ...restored, ...draft.answers };
    setAnswers(restored);
    setPrefilled(!!prefill && ["fullName", "email", "phone", "gender"].every((k) => !validate(SECTIONS[0].questions.find((q) => q.id === k)!, restored[k])));
    const start = Math.min(draft?.section ?? 0, SECTIONS.length - 1);
    const fromHash = sectionFromHash();
    const s = fromHash !== null && fromHash <= start ? fromHash : start;
    setSection(s);
    setFurthest(start);
    if (draft?.answers && Object.keys(draft.answers).length > 1) {
      setSavedAt(draft.savedAt);
      toast.success("Welcome back — we restored your saved answers.");
    } else {
      track(EVENTS.applicationStart, { prefilled: !!prefill });
    }
    window.history.replaceState({ section: s }, "", `#section-${s + 1}`);
    setReady(true);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- browser back / forward moves between sections ---------- */
  useEffect(() => {
    const onPop = () => {
      pushes.current = Math.max(0, pushes.current - 1);
      const s = sectionFromHash();
      if (s !== null) setSection((cur) => (s <= furthest ? s : cur));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [furthest]);

  /* ---------- autosave draft ---------- */
  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => {
      const now = Date.now();
      writeJSON(DRAFT_KEY, { answers, section: Math.max(section, furthest), savedAt: now } satisfies Draft);
      setSavedAt(now);
    }, 400);
    return () => window.clearTimeout(t);
  }, [answers, section, furthest, ready]);

  const current = SECTIONS[section];
  const isLast = section === SECTIONS.length - 1;
  const prog = useMemo(() => progress(answers), [answers]);
  const lowScore = wantsEmi(answers) && answers.creditScore === LOW_SCORE;
  const pct = prog.total ? Math.round((prog.done / prog.total) * 100) : 0;

  const setValue = useCallback((id: string, v: string | string[]) => {
    setAnswers((a) => ({ ...a, [id]: v }));
    setErrors((e) => (e[id] ? { ...e, [id]: "" } : e));
  }, []);

  const goTo = (s: number, push = true) => {
    setSection(s);
    if (push) {
      window.history.pushState({ section: s }, "", `#section-${s + 1}`);
      pushes.current += 1;
    } else window.history.replaceState({ section: s }, "", `#section-${s + 1}`);
    window.requestAnimationFrame(() => {
      cardTop.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.getElementById("section-title")?.focus({ preventScroll: true });
    });
  };

  const validateSection = () => {
    const errs: Record<string, string> = {};
    current.questions
      .filter((q) => isVisible(q, answers))
      .forEach((q) => {
        const e = validate(q, answers[q.id]);
        if (e) errs[q.id] = e;
      });
    if (isLast && !consent) errs.consent = "Please confirm to submit";
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      if (section === 0 && ["fullName", "email", "phone", "gender"].includes(first)) setEditContact(true);
      window.setTimeout(() => {
        const el = document.getElementById(`q-${first}`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        (el?.querySelector("input, select, textarea") as HTMLElement | null)?.focus({ preventScroll: true });
      }, 50);
      return false;
    }
    return true;
  };

  const next = () => {
    if (!validateSection()) return;
    track(EVENTS.sectionComplete, { section: current.id, index: section + 1 });
    const n = section + 1;
    setFurthest((f) => Math.max(f, n));
    goTo(n);
  };

  const submit = async () => {
    if (inFlight.current || !validateSection()) return;
    inFlight.current = true;
    setBusy(true);
    const s = (id: string) => (typeof answers[id] === "string" ? (answers[id] as string).trim() : "");
    const gender = s("gender") === "Female" ? "female" : "male";
    try {
      await createLead({
        formTitle: PT_FORM_TITLE,
        sourceOfLead: sourceUrl(),
        fullName: s("fullName"),
        email: s("email").toLowerCase(),
        phoneNumber: s("phone"),
        highestQualification: s("qualification"),
        collegeName: s("college"),
        gender,
        fieldOfInterest: PT_FIELD_OF_INTEREST,
      });
    } catch (err) {
      console.error("Application lead save failed", err);
      toast.error("Something went wrong on our side. Please try once more.");
      track(EVENTS.applicationError, { stage: "lead" });
      inFlight.current = false;
      setBusy(false);
      return;
    }
    try {
      await notifyPlacement({ answers: answersByLabel(answers), emiEligible: wantsEmi(answers) ? !lowScore : null, sourceUrl: sourceUrl() });
    } catch (err) {
      // Same as live: the lead is already saved, so the applicant is not blocked.
      console.error("Application answers webhook failed", err);
      track(EVENTS.applicationError, { stage: "answers_webhook" });
    }
    const record: ApplicationRecord = {
      name: s("fullName").split(/\s+/)[0],
      fullName: s("fullName"),
      email: s("email").toLowerCase(),
      phone: s("phone"),
      submittedAt: Date.now(),
      lowScore,
    };
    writeJSON(APPLICATION_KEY, record);
    removeKey(DRAFT_KEY);
    track(EVENTS.applicationSubmit, {
      pay_mode: typeof answers.payMode === "string" ? answers.payMode : undefined,
      decision: typeof answers.decision === "string" ? answers.decision : undefined,
      emi_eligible: wantsEmi(answers) ? !lowScore : undefined,
    });
    router.push(withAttribution(PT_PORTAL_PATH));
  };

  /* ---------- question renderer ---------- */
  const renderQuestion = (q: Question) => {
    const err = errors[q.id];
    const val = answers[q.id];
    const common = {
      id: q.id,
      "aria-invalid": !!err || undefined,
      "aria-describedby": describedBy(q.id, err, q.help),
    };
    let control: React.ReactNode;
    switch (q.type) {
      case "select":
        control = (
          <Select {...common} error={err} value={(val as string) ?? ""} onChange={(e) => setValue(q.id, e.target.value)}>
            <option value="" disabled>
              Select one
            </option>
            {q.options!.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </Select>
        );
        break;
      case "chips":
      case "multi":
        control = (
          <ChoiceChips
            name={q.id}
            options={q.options!}
            value={val}
            multiple={q.type === "multi"}
            onChange={(v) => setValue(q.id, v)}
            error={err}
          />
        );
        break;
      case "scale":
        control = <Scale name={q.id} value={val as string | undefined} onChange={(v) => setValue(q.id, v)} error={err} />;
        break;
      case "textarea": {
        const len = typeof val === "string" ? val.trim().length : 0;
        control = (
          <div className="relative">
            <textarea
              {...common}
              rows={4}
              className={inputClass(err, "resize-y pb-8")}
              placeholder={q.placeholder}
              value={(val as string) ?? ""}
              onChange={(e) => setValue(q.id, e.target.value)}
            />
            <span className={`pointer-events-none absolute bottom-3 right-4 text-xs tabular ${len >= (q.minLength ?? 0) ? "text-success-600" : "text-ink-400"}`} aria-live="polite">
              {len >= (q.minLength ?? 0) ? <Check className="inline h-3.5 w-3.5" aria-label="Long enough" /> : `${len}/${q.minLength}`}
            </span>
          </div>
        );
        break;
      }
      default:
        control = (
          <input
            {...common}
            type={q.type === "number" ? "text" : q.type}
            inputMode={q.inputMode}
            autoComplete={q.autoComplete}
            maxLength={q.type === "tel" ? 10 : q.type === "number" ? 4 : undefined}
            className={inputClass(err, q.type === "tel" || q.type === "number" ? "tabular" : "")}
            placeholder={q.placeholder}
            value={(val as string) ?? ""}
            onChange={(e) => setValue(q.id, q.type === "tel" || q.type === "number" ? e.target.value.replace(/\D/g, "") : e.target.value)}
          />
        );
    }
    const group = ["chips", "multi", "scale"].includes(q.type);
    return (
      <Field key={q.id} id={q.id} label={q.label} error={err} help={q.help} optional={q.optional} group={group}>
        {control}
        {q.id === "creditScore" && val === LOW_SCORE && (
          <div className="mt-3 flex gap-2.5 rounded-xl border border-gold-500/40 bg-gold-50 p-3.5 text-sm text-gold-800" role="status">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <span>
              Credit scores below {EMI_MIN_SCORE} are <strong>not eligible for EMI</strong>. You can still apply and pay the fee in full.
            </span>
          </div>
        )}
        {q.id === "creditScore" && val === "I don't know" && (
          <p className="mt-2 text-[13px] text-ink-500">
            You can check it free on the CIBIL website or in apps like Paytm or OneScore. EMI needs {EMI_MIN_SCORE} or above.
          </p>
        )}
      </Field>
    );
  };

  const contactIds = ["fullName", "email", "phone", "gender"];
  const visible = current.questions.filter((q) => isVisible(q, answers));
  const showContactSummary = section === 0 && prefilled && !editContact;
  const fields = showContactSummary ? visible.filter((q) => !contactIds.includes(q.id)) : visible;

  return (
    <div className="min-h-dvh bg-cream-200">
      <header className="border-b border-black/[0.06] bg-white">
        <div className="container-x flex h-16 items-center justify-between gap-4">
          <Link href={PT_PATH} className="flex min-w-0 items-center gap-3" aria-label="Back to program details">
            <span className="inline-flex shrink-0 items-center rounded-[10px] bg-ink-900 px-2.5 py-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/image/logo.webp" alt="Finsckool" width={100} height={29} className="h-6 w-auto" />
            </span>
            <span className="hidden min-w-0 sm:block">
              <span className="block truncate text-sm font-bold text-ink-900">Finance Career Advancement &amp; Placement Track</span>
              <span className="block text-[11px] text-ink-500">Finsckool · Admissions portal</span>
            </span>
          </Link>
          <a href={CONTACT.phoneHref} className="text-sm font-medium text-ink-600 hover:text-ink-900">
            <span className="hidden sm:inline">Need help? </span>
            <span className="font-semibold text-ink-900 tabular">{CONTACT.phoneDisplay}</span>
          </a>
        </div>
        <div className="container-x pb-4">
          <Stepper steps={ADMISSION_STAGES} current={0} />
        </div>
      </header>

      <main id="main" className="container-x grid gap-6 py-6 sm:py-10 lg:grid-cols-[320px_1fr] lg:items-start lg:gap-8">
        {/* ---------------- form card ---------------- */}
        <div ref={cardTop} className="order-1 scroll-mt-4 lg:order-2">
          <div className="overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-card">
            <div className="border-b border-line-soft bg-gradient-to-b from-gold-50 to-white px-5 pb-6 pt-5 sm:px-8 sm:pt-7">
              <div className="flex items-center justify-between gap-3 text-xs font-medium">
                <span className="font-semibold text-gold-800">
                  Section {section + 1} of {SECTIONS.length}
                </span>
                <span className="text-ink-500 tabular" aria-live="polite">
                  {prog.done} of {prog.total} answered
                </span>
              </div>
              <div className="mt-3 grid grid-cols-6 gap-1.5">
                {SECTIONS.map((s, i) => {
                  const reachable = i <= furthest && i !== section;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={!reachable}
                      onClick={() => goTo(i)}
                      aria-label={`Section ${i + 1}: ${s.title}${i < furthest ? " (completed)" : ""}`}
                      aria-current={i === section ? "step" : undefined}
                      className="group py-1.5 disabled:cursor-default"
                    >
                      <span
                        className={`block h-1.5 rounded-full transition ${
                          i === section ? "bg-ink-900" : i < furthest ? "bg-gold-500 group-hover:bg-gold-600" : i <= furthest ? "bg-gold-300" : "bg-ink-900/10"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-ink-600">
                  <Clock className="h-3.5 w-3.5" aria-hidden /> About <strong className="font-semibold text-ink-900">10 mins</strong>
                </span>
                {remaining && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-ink-600">
                    Submit within <strong className="font-semibold text-ink-900 tabular">{remaining}</strong>
                  </span>
                )}
                {savedAt && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-success-50 px-2.5 py-1 text-success-600">
                    <CloudCheck className="h-3.5 w-3.5" aria-hidden /> Draft saved on this device
                  </span>
                )}
              </div>
              <h1 id="section-title" tabIndex={-1} className="mt-5 text-[26px] font-bold tracking-tight text-ink-900 outline-none sm:text-[30px]">
                {current.title}
              </h1>
              <p className="mt-1 text-[15px] text-ink-500">{current.sub}</p>
            </div>

            <div className={`px-5 py-6 sm:px-8 sm:py-8 ${ready ? "" : "opacity-0"}`} key={section}>
              <div className="animate-rise space-y-7">
                {showContactSummary && (
                  <div className="rounded-2xl border border-line bg-cream-100 p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="flex items-center gap-1.5 text-sm font-semibold text-ink-900">
                          <BadgeCheck className="h-4 w-4 text-success-600" aria-hidden /> We already have your details
                        </p>
                        <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
                          {[
                            ["Name", answers.fullName],
                            ["Mobile", answers.phone ? `+91 ${answers.phone}` : ""],
                            ["Email", answers.email],
                            ["Gender", answers.gender],
                          ].map(([k, v]) => (
                            <div key={k as string} className="flex min-w-0 gap-2">
                              <dt className="w-14 shrink-0 text-ink-500">{k}</dt>
                              <dd className="truncate font-medium text-ink-900">{v as string}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditContact(true)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink-900 hover:border-ink-900/30"
                      >
                        <Pencil className="h-3 w-3" aria-hidden /> Edit
                      </button>
                    </div>
                    <p className="mt-3 text-xs text-ink-500">Please use the name as it appears on your ID.</p>
                  </div>
                )}
                {fields.map(renderQuestion)}

                {isLast && (
                  <div id="q-consent" className="scroll-mt-32">
                    <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-sm leading-relaxed transition ${errors.consent ? "border-danger-600/60 bg-danger-50/50" : "border-line bg-cream-100 hover:border-gold-600/50"}`}>
                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => {
                          setConsent(e.target.checked);
                          if (errors.consent) setErrors((x) => ({ ...x, consent: "" }));
                        }}
                        aria-invalid={!!errors.consent || undefined}
                        aria-describedby={errors.consent ? "consent-error" : undefined}
                        className="mt-0.5 h-5 w-5 shrink-0 accent-ink-900"
                      />
                      <span className="text-ink-600">I confirm these answers are true, and I agree that Finsckool may call, WhatsApp and email me about my application.</span>
                    </label>
                    {errors.consent && (
                      <p id="consent-error" role="alert" className="mt-2 text-[13px] font-medium text-danger-600">
                        {errors.consent}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-line-soft bg-cream-50 px-5 py-4 sm:px-8">
              {section > 0 ? (
                <Button variant="outline" onClick={() => (pushes.current > 0 ? window.history.back() : goTo(section - 1, false))} icon={<ArrowLeft className="h-4 w-4" aria-hidden />}>
                  Back
                </Button>
              ) : (
                <span className="text-xs text-ink-500">
                  <span className="font-semibold text-ink-900 tabular">{pct}%</span> complete
                </span>
              )}
              <Button
                variant={isLast ? "gold" : "primary"}
                size="lg"
                onClick={isLast ? submit : next}
                loading={busy}
                disabled={busy}
                icon={isLast && !busy ? <BadgeCheck className="h-4 w-4" aria-hidden /> : undefined}
                iconRight={!isLast ? <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden /> : undefined}
              >
                {busy ? "Submitting…" : isLast ? "Submit application" : "Save & continue"}
              </Button>
            </div>
          </div>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-ink-500">
            <Info className="h-3.5 w-3.5" aria-hidden /> Your answers are saved on this device as you go.
          </p>
        </div>

        {/* ---------------- sidebar ---------------- */}
        <aside className="order-2 space-y-4 lg:sticky lg:top-6 lg:order-1" aria-label="About this application">
          <div className="rounded-[var(--radius-card)] border border-line bg-white p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-500">Program highlights</p>
            <ul className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-1">
              {HIGHLIGHTS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2.5 rounded-xl bg-cream-100 p-3 text-[13px] font-medium leading-snug text-ink-900">
                  <Icon className="h-4 w-4 shrink-0 text-gold-700" aria-hidden />
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[var(--radius-card)] border border-line bg-white p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-500">Selective admission</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              Every application is reviewed by our admissions team. Shortlisted applicants get a 1:1 profile review call with a mentor. We only enrol people we are confident we
              can place.
            </p>
          </div>
          <div className="on-dark rounded-[var(--radius-card)] bg-ink-950 p-5 text-white">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300">
              <Wallet className="h-4 w-4" aria-hidden /> Fees &amp; EMI
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-white/75">
              <li>Applying is free.</li>
              <li>
                Program fee: <strong className="font-semibold text-white">₹{formatINR(PT_FEE)} + GST</strong>.
              </li>
              <li>Pay once, or through a 6-month EMI.</li>
              <li>
                EMI needs a credit score (CIBIL) of <strong className="font-semibold text-white">{EMI_MIN_SCORE} or above</strong>.
              </li>
            </ul>
          </div>
          <Link href={PT_PATH} className="inline-flex items-center gap-1.5 px-1 text-sm font-medium text-ink-600 hover:text-ink-900">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Back to program details
          </Link>
        </aside>
      </main>
    </div>
  );
}

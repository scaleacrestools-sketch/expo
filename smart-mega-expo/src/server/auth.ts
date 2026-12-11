import "server-only";
import { cookies } from "next/headers";
import type { Role } from "./models";
import { secret, sign, safeEqual, verifyPassword } from "./security";
import { isDemoMode } from "@/lib/config";

export interface SessionUser { email: string; name: string; role: Role }
const COOKIE = "sme_admin";
const MAX_AGE = 60 * 60 * 8;

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Super Admin", event_manager: "Event Manager", sales_executive: "Sales Executive",
  registration_staff: "Registration Staff", finance_manager: "Finance Manager", content_manager: "Content Manager",
};

export type Module =
  | "dashboard" | "cities" | "events" | "registrations" | "exhibitors" | "schools" | "stalls" | "bookings" | "payments"
  | "sponsorship" | "checkin" | "programme" | "gallery" | "communications" | "content" | "reports" | "users" | "settings";

const ALL: Role[] = ["super_admin", "event_manager", "sales_executive", "registration_staff", "finance_manager", "content_manager"];
/** Role-based access matrix. `export` lists roles allowed to download CSVs for that module. */
export const PERMISSIONS: Record<Module, { view: Role[]; export?: Role[] }> = {
  dashboard: { view: ALL },
  cities: { view: ["super_admin", "event_manager", "content_manager"] },
  events: { view: ["super_admin", "event_manager", "content_manager"] },
  registrations: { view: ["super_admin", "event_manager", "registration_staff"], export: ["super_admin", "event_manager"] },
  exhibitors: { view: ["super_admin", "event_manager", "sales_executive"], export: ["super_admin", "event_manager", "sales_executive"] },
  schools: { view: ["super_admin", "event_manager", "content_manager", "sales_executive"] },
  stalls: { view: ["super_admin", "event_manager", "sales_executive", "finance_manager"] },
  bookings: { view: ["super_admin", "event_manager", "sales_executive", "finance_manager"], export: ["super_admin", "finance_manager"] },
  payments: { view: ["super_admin", "finance_manager"], export: ["super_admin", "finance_manager"] },
  sponsorship: { view: ["super_admin", "event_manager", "sales_executive"], export: ["super_admin", "event_manager"] },
  checkin: { view: ["super_admin", "event_manager", "registration_staff"] },
  programme: { view: ["super_admin", "event_manager", "content_manager"] },
  gallery: { view: ["super_admin", "content_manager"] },
  communications: { view: ["super_admin", "event_manager"] },
  content: { view: ["super_admin", "content_manager"] },
  reports: { view: ["super_admin", "event_manager", "finance_manager"], export: ["super_admin", "event_manager", "finance_manager"] },
  users: { view: ["super_admin"] },
  settings: { view: ["super_admin"] },
};
export const can = (user: SessionUser | null, module: Module, action: "view" | "export" = "view") =>
  Boolean(user && PERMISSIONS[module][action]?.includes(user.role));

/** Demo accounts exist only in demonstration mode and only ever see flagged demo data. */
export const DEMO_PASSWORD = "demo-preview";
export const DEMO_USERS: SessionUser[] = (Object.keys(ROLE_LABELS) as Role[]).map((role) => ({ email: `${role.replace("_", ".")}@demo.invalid`, name: `Demo ${ROLE_LABELS[role]}`, role }));

interface EnvUser extends SessionUser { passwordHash: string }
function envUsers(): EnvUser[] {
  try { return JSON.parse(process.env.ADMIN_USERS ?? "[]"); } catch { return []; }
}

export async function authenticate(email: string, password: string): Promise<SessionUser | null> {
  const e = email.trim().toLowerCase();
  if (isDemoMode()) {
    const u = DEMO_USERS.find((d) => d.email === e);
    return u && safeEqual(password, DEMO_PASSWORD) ? u : null;
  }
  const u = envUsers().find((x) => x.email.toLowerCase() === e);
  if (!u || !verifyPassword(password, u.passwordHash)) return null;
  return { email: u.email, name: u.name, role: u.role };
}

export async function createSession(user: SessionUser) {
  const body = Buffer.from(JSON.stringify({ ...user, exp: Date.now() + MAX_AGE * 1000 })).toString("base64url");
  (await cookies()).set(COOKIE, `${body}.${sign(body, secret("SESSION_SECRET"))}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: MAX_AGE });
}
export async function destroySession() { (await cookies()).delete(COOKIE); }

export async function getSession(): Promise<SessionUser | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [body, sig] = raw.split(".");
  if (!body || !sig || !safeEqual(sig, sign(body, secret("SESSION_SECRET")))) return null;
  try {
    const { exp, ...user } = JSON.parse(Buffer.from(body, "base64url").toString());
    return typeof exp === "number" && exp > Date.now() ? (user as SessionUser) : null;
  } catch { return null; }
}

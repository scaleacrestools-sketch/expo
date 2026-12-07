import 'server-only';
import { hmacHex } from '@/lib/token';
import { DEMO_MODE } from '@/config/app';

const WINDOW_MS = 10 * 60 * 1000;
const secret = () => {
  const s = process.env.SESSION_SECRET || (DEMO_MODE ? 'finsckool-demo-otp-secret' : '');
  if (!s) throw new Error('SESSION_SECRET is required when DEMO_MODE is disabled');
  return s;
};

/** Time-windowed OTP derived from the email, so no server storage is needed in the preview. */
export async function otpFor(email: string, windowOffset = 0): Promise<string> {
  const w = Math.floor(Date.now() / WINDOW_MS) + windowOffset;
  const hex = await hmacHex(secret(), `otp:${email.toLowerCase()}:${w}`);
  return String(parseInt(hex.slice(0, 8), 16) % 1_000_000).padStart(6, '0');
}
export async function checkOtp(email: string, otp: string) {
  return otp === (await otpFor(email)) || otp === (await otpFor(email, -1));
}

import { z } from 'zod';
import { fail, guard, ok, productionAdapterMissing, readJson } from '@/lib/server/api';
import { otpFor } from '@/lib/server/otp';
import { DEMO_MODE } from '@/config/app';

export async function POST(req: Request) {
  const g = guard(req, 'otp-request', 5); if (g) return g;
  const parsed = z.object({ email: z.string().email() }).safeParse(await readJson(req));
  if (!parsed.success) return fail(400, 'INVALID_REQUEST', 'Enter a valid email address.');
  if (!DEMO_MODE) return productionAdapterMissing('Email/WhatsApp OTP delivery');
  // Demo: the OTP is returned to the browser so the flow can be exercised without an email provider.
  return ok({ sent: true, channel: 'EMAIL', simulated: true, demoOtp: await otpFor(parsed.data.email), expiresInSec: 600 });
}

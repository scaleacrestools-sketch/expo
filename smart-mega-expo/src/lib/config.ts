/**
 * Runtime mode.
 * Demonstration mode is the default and is what the Netlify preview runs in:
 * forms validate, but nothing is stored, no payment is taken and no message is sent.
 * Live mode needs DEMO_MODE=false AND a configured database.
 */
export const isDemoMode = () => process.env.DEMO_MODE !== "false" || !process.env.MONGODB_URI;

export const integrations = () => ({
  database: Boolean(process.env.MONGODB_URI),
  razorpay: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
  razorpayWebhook: Boolean(process.env.RAZORPAY_WEBHOOK_SECRET),
  whatsapp: Boolean(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID),
  email: Boolean(process.env.EMAIL_API_KEY && process.env.EMAIL_FROM),
  metaCapi: Boolean(process.env.META_PIXEL_ID && process.env.META_CAPI_TOKEN),
});

export const publicEnv = {
  gtmId: process.env.NEXT_PUBLIC_GTM_ID ?? "",
  ga4Id: process.env.NEXT_PUBLIC_GA4_ID ?? "",
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "",
  googleAdsId: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "",
  gscVerification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ?? "",
};

import type { MetadataRoute } from 'next';
// Application screens are not for search engines. The marketing site is separate.
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', disallow: '/' }] };
}

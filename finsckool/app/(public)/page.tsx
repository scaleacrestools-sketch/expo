import { Landing } from '@/components/landing/landing';
import { DEFAULT_SETTINGS } from '@/config/defaults';

export default function HomePage() {
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: DEFAULT_SETTINGS.cms.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} /><Landing /></>);
}

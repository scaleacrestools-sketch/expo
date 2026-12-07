import { readEnvStatus } from '@/components/super/org/env';
import { IntegrationsView } from '@/components/super/org/integrations-view';

// Reads the server environment on each request. Only "set / not set" is passed to the page, never a value.
export const dynamic = 'force-dynamic';
export default function IntegrationsPage() { return <IntegrationsView env={readEnvStatus()} />; }

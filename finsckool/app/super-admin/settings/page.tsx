import { readEnvStatus } from '@/components/super/org/env';
import { SettingsView } from '@/components/super/org/settings-view';

export const dynamic = 'force-dynamic';
export default function SettingsPage() { return <SettingsView env={readEnvStatus()} />; }

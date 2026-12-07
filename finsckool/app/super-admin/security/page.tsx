import { readEnvStatus } from '@/components/super/org/env';
import { SecurityView } from '@/components/super/org/security-view';

export const dynamic = 'force-dynamic';
export default function SecurityPage() { return <SecurityView env={readEnvStatus()} />; }

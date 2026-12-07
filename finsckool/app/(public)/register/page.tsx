import type { Metadata } from 'next';
import { RegisterClient } from './register-client';
export const metadata: Metadata = { title: 'Register for the Finance Career Assessment', description: 'Create your candidate profile and unlock the Finsckool Finance Career Assessment.' };
export default function RegisterPage() { return <RegisterClient />; }

import {
  Activity, BarChart3, Bell, BookOpen, Bot, Briefcase, Building2, CalendarClock, ClipboardCheck, ClipboardList, CreditCard, FileBarChart, FileStack,
  FileText, FolderKanban, GraduationCap, HelpCircle, History, KanbanSquare, LayoutDashboard, LifeBuoy, ListChecks, Map, MonitorCheck, Palette,
  ScrollText, Settings, ShieldAlert, ShieldCheck, Tags, UserCircle, Users, Workflow, type LucideIcon,
} from 'lucide-react';

export interface NavItem { href: string; label: string; icon: LucideIcon }
export interface NavSection { title: string; items: NavItem[] }

export const ADMIN_NAV: NavSection[] = [
  { title: 'Main', items: [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/admin/students', label: 'Students', icon: Users },
    { href: '/admin/crm', label: 'Leads and CRM', icon: KanbanSquare },
  ] },
  { title: 'Assessment Management', items: [
    { href: '/admin/assessments', label: 'Assessments', icon: ClipboardList },
    { href: '/admin/question-bank', label: 'Question Bank', icon: BookOpen },
    { href: '/admin/ai-generator', label: 'AI Question Generator', icon: Bot },
    { href: '/admin/documents', label: 'Uploaded Documents', icon: FileStack },
    { href: '/admin/attempts', label: 'Assessment Attempts', icon: ListChecks },
    { href: '/admin/results', label: 'Results and Reports', icon: FileBarChart },
  ] },
  { title: 'Security', items: [
    { href: '/admin/proctoring', label: 'Proctoring Overview', icon: ShieldCheck },
    { href: '/admin/proctoring?tab=active', label: 'Active Assessments', icon: Activity },
    { href: '/admin/proctoring?tab=violations', label: 'Violation Reports', icon: ShieldAlert },
    { href: '/admin/security-reviews', label: 'Security Reviews', icon: ClipboardCheck },
    { href: '/admin/proctoring?tab=devices', label: 'Device Verification', icon: MonitorCheck },
  ] },
  { title: 'Sales and Careers', items: [
    { href: '/admin/counsellors', label: 'Counsellors', icon: UserCircle },
    { href: '/admin/counsellors?tab=bookings', label: 'Counselling Bookings', icon: CalendarClock },
    { href: '/admin/counsellors?tab=followups', label: 'Follow-Ups', icon: History },
    { href: '/admin/enrollments', label: 'Training Enrollments', icon: GraduationCap },
    { href: '/admin/placements', label: 'Placement Management', icon: Briefcase },
    { href: '/admin/companies', label: 'Companies and Employers', icon: Building2 },
  ] },
  { title: 'Finance', items: [
    { href: '/admin/payments', label: 'Transactions', icon: CreditCard },
    { href: '/admin/payments?tab=payments', label: 'Payments', icon: CreditCard },
    { href: '/admin/payments?tab=refunds', label: 'Refunds', icon: History },
    { href: '/admin/analytics?tab=revenue', label: 'Revenue Analytics', icon: BarChart3 },
  ] },
  { title: 'Automation', items: [
    { href: '/admin/automation?tab=whatsapp', label: 'WhatsApp Templates', icon: FileText },
    { href: '/admin/automation?tab=email', label: 'Email Templates', icon: FileText },
    { href: '/admin/automation', label: 'Automation Rules', icon: Workflow },
    { href: '/admin/notifications', label: 'Notification Logs', icon: Bell },
    { href: '/admin/tags', label: 'Tags', icon: Tags },
  ] },
  { title: 'Settings', items: [
    { href: '/admin/cms', label: 'Website CMS', icon: Palette },
    { href: '/admin/settings?tab=users', label: 'User Management', icon: Users },
    { href: '/admin/settings?tab=roles', label: 'Roles and Permissions', icon: ShieldCheck },
    { href: '/admin/settings?tab=assessment', label: 'Assessment Settings', icon: ClipboardList },
    { href: '/admin/settings?tab=payment', label: 'Payment Settings', icon: CreditCard },
    { href: '/admin/settings?tab=integrations', label: 'Integration Settings', icon: Workflow },
    { href: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollText },
    { href: '/admin/settings', label: 'System Settings', icon: Settings },
  ] },
];

export const STUDENT_NAV: NavSection[] = [
  { title: 'Assessment', items: [
    { href: '/student/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/student/assessment', label: 'My Assessment', icon: ClipboardList },
    { href: '/student/results', label: 'Assessment Results', icon: FileBarChart },
    { href: '/student/career-report', label: 'Career Readiness Report', icon: FileText },
  ] },
  { title: 'Career', items: [
    { href: '/student/career-roadmap', label: 'My Career Roadmap', icon: Map },
    { href: '/student/counselling', label: 'Counselling', icon: CalendarClock },
    { href: '/student/learning', label: 'My Learning', icon: GraduationCap },
    { href: '/student/projects', label: 'Projects', icon: FolderKanban },
    { href: '/student/placements', label: 'Placement Opportunities', icon: Briefcase },
  ] },
  { title: 'Account', items: [
    { href: '/student/payments', label: 'Payment History', icon: CreditCard },
    { href: '/student/profile', label: 'Profile', icon: UserCircle },
    { href: '/student/help', label: 'Help and Support', icon: LifeBuoy },
  ] },
];

export const EMPLOYER_NAV: NavSection[] = [
  { title: 'Employer', items: [
    { href: '/employer', label: 'Candidates', icon: Users },
    { href: '/employer/jobs', label: 'Our Openings', icon: Briefcase },
    { href: '/employer/help', label: 'Help', icon: HelpCircle },
  ] },
];

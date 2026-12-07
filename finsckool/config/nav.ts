import {
  Activity, BarChart3, Bell, BookOpen, Briefcase, Building2, CalendarClock, ClipboardCheck, ClipboardList, Compass, CreditCard, Database, FileBarChart, FileStack,
  FileText, Filter, Flag, GitBranch, GraduationCap, HelpCircle, History, IndianRupee, KanbanSquare, KeyRound, LayoutDashboard, LifeBuoy, ListChecks, Lock, Mail, MessageSquare,
  Package, PieChart, Plug, Receipt, RotateCcw, ScrollText, Settings, ShieldAlert, ShieldCheck, Sparkles, Tags, Target, TrendingUp, UserCircle, UserCog, Users, UsersRound, Workflow,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem { href: string; label: string; icon: LucideIcon }
export interface NavSection { title: string; items: NavItem[] }

/** Admin Operations Portal: daily work on candidates, assessments, security review and career operations. */
export const ADMIN_NAV: NavSection[] = [
  { title: 'Overview', items: [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/activity', label: 'Recent Activity', icon: History },
  ] },
  { title: 'Candidate Operations', items: [
    { href: '/admin/candidates', label: 'All Candidates', icon: Users },
    { href: '/admin/candidates?view=registrations', label: 'Registrations', icon: FileText },
    { href: '/admin/candidates?view=paid', label: 'Paid Candidates', icon: CreditCard },
    { href: '/admin/candidates?view=pending', label: 'Pending Assessments', icon: CalendarClock },
    { href: '/admin/candidates?view=completed', label: 'Completed Assessments', icon: ClipboardCheck },
    { href: '/admin/results', label: 'Results', icon: FileBarChart },
  ] },
  { title: 'Assessment Management', items: [
    { href: '/admin/assessments', label: 'Assessments', icon: ClipboardList },
    { href: '/admin/question-bank', label: 'Question Bank', icon: BookOpen },
    { href: '/admin/ai-generator', label: 'AI Question Generator', icon: Sparkles },
    { href: '/admin/documents', label: 'Documents', icon: FileStack },
    { href: '/admin/attempts', label: 'Assessment Attempts', icon: ListChecks },
  ] },
  { title: 'Security', items: [
    { href: '/admin/proctoring', label: 'Active Examinations', icon: Activity },
    { href: '/admin/proctoring?tab=events', label: 'Security Events', icon: ShieldAlert },
    { href: '/admin/security-reviews', label: 'Proctoring Reviews', icon: ShieldCheck },
    { href: '/admin/security-reviews?tab=reassessment', label: 'Reassessment Requests', icon: RotateCcw },
  ] },
  { title: 'Career Operations', items: [
    { href: '/admin/counselling', label: 'Counselling', icon: CalendarClock },
    { href: '/admin/crm', label: 'CRM Pipeline', icon: KanbanSquare },
    { href: '/admin/counselling?tab=followups', label: 'Follow-Ups', icon: Flag },
    { href: '/admin/training', label: 'Training Candidates', icon: GraduationCap },
    { href: '/admin/placements', label: 'Placement Candidates', icon: Briefcase },
  ] },
  { title: 'Communication', items: [
    { href: '/admin/notifications', label: 'Notifications', icon: Bell },
    { href: '/admin/notifications?tab=whatsapp', label: 'WhatsApp Logs', icon: MessageSquare },
    { href: '/admin/notifications?tab=email', label: 'Email Logs', icon: Mail },
    { href: '/admin/tags', label: 'Candidate Tags', icon: Tags },
  ] },
  { title: 'Settings', items: [
    { href: '/admin/profile', label: 'My Profile', icon: UserCircle },
    { href: '/admin/profile?tab=permissions', label: 'Assigned Permissions', icon: KeyRound },
  ] },
];

/** Super Admin Business Management Portal: organisation-level analytics, people, finance, products and governance. */
export const SUPER_ADMIN_NAV: NavSection[] = [
  { title: 'Business Intelligence', items: [
    { href: '/super-admin/dashboard', label: 'Executive Overview', icon: LayoutDashboard },
    { href: '/super-admin/funnel', label: 'Funnel Analytics', icon: Filter },
    { href: '/super-admin/revenue', label: 'Revenue Analytics', icon: TrendingUp },
    { href: '/super-admin/analytics', label: 'Marketing Attribution', icon: Target },
    { href: '/super-admin/analytics?tab=outcomes', label: 'Career Outcomes', icon: Compass },
  ] },
  { title: 'Organisation', items: [
    { href: '/super-admin/admin-users', label: 'Admin Users', icon: UserCog },
    { href: '/super-admin/admin-users?tab=employees', label: 'Employees', icon: Users },
    { href: '/super-admin/teams', label: 'Teams', icon: UsersRound },
    { href: '/super-admin/teams?tab=counsellors', label: 'Counsellors', icon: UserCircle },
    { href: '/super-admin/roles', label: 'Roles and Permissions', icon: KeyRound },
    { href: '/super-admin/permissions', label: 'Access Management', icon: Lock },
  ] },
  { title: 'Candidates', items: [
    { href: '/super-admin/candidates', label: 'All Candidates', icon: Database },
    { href: '/super-admin/candidates?tab=distribution', label: 'Candidate Distribution', icon: PieChart },
    { href: '/super-admin/candidates?tab=assessment', label: 'Global Assessment Data', icon: BarChart3 },
    { href: '/super-admin/candidates?tab=lifecycle', label: 'Lifecycle Analytics', icon: GitBranch },
  ] },
  { title: 'Products', items: [
    { href: '/super-admin/products', label: 'Assessment Products', icon: Package },
    { href: '/super-admin/products?tab=pricing', label: 'Assessment Pricing', icon: IndianRupee },
    { href: '/super-admin/products?tab=training', label: 'Training Products', icon: GraduationCap },
    { href: '/super-admin/products?tab=pathways', label: 'Career Pathways', icon: Compass },
    { href: '/super-admin/products?tab=questions', label: 'Global Question Bank', icon: BookOpen },
  ] },
  { title: 'Finance', items: [
    { href: '/super-admin/payments', label: 'Transactions', icon: CreditCard },
    { href: '/super-admin/revenue?tab=summary', label: 'Revenue', icon: IndianRupee },
    { href: '/super-admin/refunds', label: 'Refunds', icon: Receipt },
    { href: '/super-admin/payments?tab=reconciliation', label: 'Payment Reconciliation', icon: ClipboardCheck },
    { href: '/super-admin/payments?tab=exports', label: 'Financial Exports', icon: FileBarChart },
  ] },
  { title: 'Automation', items: [
    { href: '/super-admin/automations', label: 'Automation Rules', icon: Workflow },
    { href: '/super-admin/templates', label: 'WhatsApp Templates', icon: MessageSquare },
    { href: '/super-admin/templates?tab=email', label: 'Email Templates', icon: Mail },
    { href: '/super-admin/automations?tab=delivery', label: 'Notification Delivery', icon: Bell },
    { href: '/super-admin/automations?tab=performance', label: 'Automation Performance', icon: Activity },
  ] },
  { title: 'Integrations', items: [
    { href: '/super-admin/integrations', label: 'All Integrations', icon: Plug },
  ] },
  { title: 'Security and Governance', items: [
    { href: '/super-admin/security', label: 'Security Overview', icon: ShieldCheck },
    { href: '/super-admin/audit-logs', label: 'Audit Logs', icon: ScrollText },
    { href: '/super-admin/security?tab=retention', label: 'Data Retention', icon: Database },
    { href: '/super-admin/security?tab=access', label: 'Access Logs', icon: History },
    { href: '/super-admin/security?tab=config', label: 'Security Configuration', icon: Lock },
    { href: '/super-admin/security?tab=health', label: 'System Health', icon: Activity },
  ] },
  { title: 'Settings', items: [
    { href: '/super-admin/settings', label: 'Branding', icon: Settings },
    { href: '/super-admin/settings?tab=organisation', label: 'Organisation', icon: Building2 },
    { href: '/super-admin/settings?tab=application', label: 'Application', icon: Settings },
    { href: '/super-admin/settings?tab=flags', label: 'Feature Flags', icon: Flag },
    { href: '/super-admin/settings?tab=environment', label: 'Demo and Production', icon: GitBranch },
  ] },
];

/** Student Assessment Portal: a short, flat list. Rendered as a top navigation bar, not a sidebar. */
export const STUDENT_NAV: NavItem[] = [
  { href: '/student/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/student/assessment', label: 'My Assessment', icon: ClipboardList },
  { href: '/student/results', label: 'Results', icon: FileBarChart },
  { href: '/student/career-report', label: 'Career Report', icon: FileText },
  { href: '/student/counselling', label: 'Counselling', icon: CalendarClock },
  { href: '/student/career-pathway', label: 'Career Pathway', icon: Compass },
  { href: '/student/payments', label: 'Payments', icon: CreditCard },
  { href: '/student/profile', label: 'Profile', icon: UserCircle },
  { href: '/student/support', label: 'Support', icon: LifeBuoy },
];

export const EMPLOYER_NAV: NavSection[] = [
  { title: 'Employer', items: [
    { href: '/employer', label: 'Candidates', icon: Users },
    { href: '/employer/jobs', label: 'Our Openings', icon: Briefcase },
    { href: '/employer/help', label: 'Help', icon: HelpCircle },
  ] },
];

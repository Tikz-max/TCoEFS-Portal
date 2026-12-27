import {
  Award,
  BookOpen,
  CalendarDays,
  ClipboardList,
  CreditCard,
  FileText,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  Sprout,
  UserCheck,
  Users,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { label: string; href: string; icon: LucideIcon; /** Other addresses that belong to this item. */ also?: string[] };
export type NavGroup = { label: string; items: NavItem[] };

const dashboard: NavGroup = { label: "Overview", items: [{ label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard }] };
const programmes: NavItem = { label: "Programmes", href: "/admin/postgraduate", icon: GraduationCap };
const applications: NavItem = { label: "Applications", href: "/admin/applications", icon: ClipboardList };
const training: NavGroup = {
  label: "Training",
  items: [
    { label: "Courses", href: "/admin/training", icon: Sprout },
    { label: "Registrations", href: "/admin/training/registrations", icon: UserCheck },
  ],
};
const elearning: NavGroup = { label: "E-learning", items: [{ label: "Online courses", href: "/admin/elearning", icon: BookOpen }] };

const participant: NavGroup[] = [
  {
    label: "Postgraduate",
    items: [
      { label: "My application", href: "/applicant/dashboard", icon: LayoutDashboard, also: ["/applicant/application"] },
      { label: "Documents", href: "/applicant/documents", icon: FileText },
    ],
  },
  {
    label: "Training",
    items: [
      { label: "My training", href: "/training/dashboard", icon: Sprout, also: ["/training/register"] },
      { label: "Schedule", href: "/training/schedule", icon: CalendarDays },
      { label: "Payment", href: "/training/payment", icon: CreditCard },
      { label: "Materials", href: "/training/materials", icon: FolderOpen },
      { label: "Certificate", href: "/training/certificate", icon: Award },
    ],
  },
  {
    label: "E-learning",
    items: [
      { label: "My courses", href: "/elearning/dashboard", icon: BookOpen, also: ["/elearning/course"] },
      { label: "Certificates", href: "/elearning/certificates", icon: Award },
    ],
  },
];

const admin: NavGroup[] = [
  dashboard,
  { label: "Postgraduate", items: [applications, programmes] },
  training,
  elearning,
  {
    label: "Office",
    items: [
      { label: "Payments", href: "/admin/payments", icon: CreditCard },
      { label: "Coordinators", href: "/admin/users", icon: Users },
    ],
  },
];

const byRole: Record<string, NavGroup[]> = {
  participant,
  admin,
  super_admin: admin,
  admissions_officer: [dashboard, { label: "Postgraduate", items: [applications, programmes] }],
  training_coordinator: [dashboard, training],
  e_learning_coordinator: [dashboard, elearning],
};

export const navFor = (role: string): NavGroup[] => byRole[role] ?? participant;

/** The item whose address matches the page most closely. */
export function currentItem(groups: NavGroup[], pathname: string): NavItem | undefined {
  let best: { item: NavItem; length: number } | undefined;
  for (const item of groups.flatMap((g) => g.items)) {
    for (const base of [item.href, ...(item.also ?? [])]) {
      if ((pathname === base || pathname.startsWith(`${base}/`)) && base.length > (best?.length ?? 0)) best = { item, length: base.length };
    }
  }
  return best?.item;
}

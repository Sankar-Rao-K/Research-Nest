import {
  LayoutDashboard,
  Users,
  UserPlus,
  FolderKanban,
  Award,
  Cpu,
  ShieldCheck,
  GraduationCap,
  ListChecks,
  FolderOpen,
  ScrollText,
  User,
  Bell,
  type LucideIcon,
} from "lucide-react";
import { ROLES, type Role } from "@/constants";

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

export const navByRole: Record<Role, NavItem[]> = {
  [ROLES.ADMIN]: [
    { label: "Dashboard",      to: "/admin",               icon: LayoutDashboard },
    { label: "Users",          to: "/admin/users",         icon: Users },
    { label: "Register Staff", to: "/admin/staff/register",icon: UserPlus },
    { label: "All Projects",   to: "/admin/projects",      icon: FolderKanban },
    { label: "Technologies",   to: "/admin/technologies",  icon: Cpu },
    { label: "Certifications", to: "/admin/certifications",icon: ShieldCheck },
    { label: "Notifications",  to: "/notifications",       icon: Bell },
    { label: "Profile",        to: "/profile",             icon: User },
  ],
  [ROLES.STAFF]: [
    { label: "Dashboard",         to: "/staff",                    icon: LayoutDashboard },
    { label: "Students",          to: "/staff/students/register",  icon: GraduationCap },
    { label: "All Projects",      to: "/staff/projects",           icon: FolderKanban },
    { label: "Marks",             to: "/staff/marks",              icon: ListChecks },
    { label: "Certifications",    to: "/staff/certifications",     icon: Award },
    { label: "Notifications",     to: "/notifications",            icon: Bell },
    { label: "Profile",           to: "/profile",                  icon: User },
  ],
  [ROLES.STUDENT]: [
    { label: "Dashboard",    to: "/student",              icon: LayoutDashboard },
    { label: "My Projects",  to: "/student/projects",     icon: FolderOpen },
    { label: "Certificates", to: "/student/certificates", icon: ScrollText },
    { label: "Notifications",to: "/notifications",        icon: Bell },
    { label: "Profile",      to: "/profile",              icon: User },
  ],
};

export const homeByRole: Record<Role, string> = {
  [ROLES.ADMIN]:   "/admin",
  [ROLES.STAFF]:   "/staff",
  [ROLES.STUDENT]: "/student",
};
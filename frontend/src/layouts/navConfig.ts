import {
  LayoutDashboard,
  Users,
  UserPlus,
  FolderKanban,
  Award,
  Cpu,
  ShieldCheck,
  GraduationCap,
  FilePlus2,
  ListChecks,
  FolderOpen,
  UploadCloud,
  ScrollText,
  User,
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
    { label: "Dashboard", to: "/admin", icon: LayoutDashboard },
    { label: "Users", to: "/admin/users", icon: Users },
    { label: "Register Staff", to: "/admin/staff/register", icon: UserPlus },
    { label: "All Projects", to: "/admin/projects", icon: FolderKanban },
    { label: "Technologies", to: "/admin/technologies", icon: Cpu },
    { label: "Certifications", to: "/admin/certifications", icon: ShieldCheck },
    { label: "Profile", to: "/profile", icon: User },
  ],
  [ROLES.STAFF]: [
    { label: "Dashboard", to: "/staff", icon: LayoutDashboard },
    { label: "Register Student", to: "/staff/students/register", icon: GraduationCap },
    { label: "Projects", to: "/staff/projects", icon: FolderKanban },
    { label: "Create Project", to: "/staff/projects/new", icon: FilePlus2 },
    { label: "Marks", to: "/staff/marks", icon: ListChecks },
    { label: "Certifications", to: "/staff/certifications", icon: Award },
    { label: "Profile", to: "/profile", icon: User },
  ],
  [ROLES.STUDENT]: [
    { label: "Dashboard", to: "/student", icon: LayoutDashboard },
    { label: "My Projects", to: "/student/projects", icon: FolderOpen },
    { label: "Upload Files", to: "/student/upload", icon: UploadCloud },
    { label: "Certificates", to: "/student/certificates", icon: ScrollText },
    { label: "Profile", to: "/profile", icon: User },
  ],
};

export const homeByRole: Record<Role, string> = {
  [ROLES.ADMIN]: "/admin",
  [ROLES.STAFF]: "/staff",
  [ROLES.STUDENT]: "/student",
};
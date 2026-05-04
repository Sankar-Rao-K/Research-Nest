import { cn } from "@/lib/utils";
import type { ProjectStatus, CertStatus } from "@/constants";

const projectMap: Record<ProjectStatus, string> = {
  Proposed: "bg-muted text-muted-foreground border-border",
  Active: "bg-info/10 text-info border-info/30",
  "Under Review": "bg-warning/15 text-warning-foreground border-warning/40",
  Completed: "bg-success/10 text-success border-success/30",
  Archived: "bg-secondary text-secondary-foreground border-border",
};

const certMap: Record<CertStatus, string> = {
  Pending: "bg-muted text-muted-foreground border-border",
  Endorsed: "bg-info/10 text-info border-info/30",
  Approved: "bg-success/10 text-success border-success/30",
  Rejected: "bg-destructive/10 text-destructive border-destructive/30",
};

interface Props {
  status: ProjectStatus | CertStatus;
  className?: string;
}

export function StatusBadge({ status, className }: Props) {
  const cls = (projectMap as Record<string, string>)[status] ?? (certMap as Record<string, string>)[status] ?? "";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        cls,
        className
      )}
    >
      {status}
    </span>
  );
}
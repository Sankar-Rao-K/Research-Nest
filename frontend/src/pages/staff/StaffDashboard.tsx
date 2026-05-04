import { useEffect, useState } from "react";
import { FolderKanban, Award, Clock, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/services/api";

export default function StaffDashboard() {
  const { user } = useAuth();
  const [dash, setDash] = useState<any>(null);

  useEffect(() => {
    api.get("/dashboard/staff").then(r => setDash(r.data)).catch(() => {});
  }, []);

  const myProjects = dash?.myProjects ?? [];
  const inReview = myProjects.filter((p: any) => p.status === "UNDER_REVIEW");

  return (
    <div className="space-y-6">
      <PageHeader title={`Welcome, ${user?.name}`} description="Your active projects and pending tasks." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="My Projects" value={myProjects.length} icon={FolderKanban} />
        <StatCard label="In Review" value={inReview.length} icon={Clock} tone="warning" />
        <StatCard label="My Students" value={dash?.myStudents ?? "—"} icon={Users} tone="success" />
        <StatCard label="Pending Endorsements" value={dash?.pendingEndorsements ?? "—"} icon={Award} tone="accent" />
      </div>
      <Card>
        <CardHeader><CardTitle>My Projects</CardTitle></CardHeader>
        <CardContent>
          {myProjects.length === 0
            ? <p className="text-sm text-muted-foreground">No projects yet.</p>
            : <ul className="divide-y divide-border">
                {myProjects.map((p: any) => (
                  <li key={p.projectId} className="flex items-center justify-between py-3">
                    <div>
                      <Link to={`/projects/${p.projectId}`} className="text-sm font-medium hover:text-primary hover:underline">{p.title}</Link>
                      <p className="text-xs text-muted-foreground">{p.domain ?? "—"}</p>
                    </div>
                    <StatusBadge status={p.status} />
                  </li>
                ))}
              </ul>
          }
        </CardContent>
      </Card>
    </div>
  );
}
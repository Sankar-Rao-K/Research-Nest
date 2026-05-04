import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FolderOpen, Award, GraduationCap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/services/api";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [dash, setDash] = useState<any>(null);

  useEffect(() => {
    api.get("/dashboard/student").then(r => setDash(r.data)).catch(() => {});
  }, []);

  const myProjects = dash?.assignedProjects ?? [];
  const myCerts = dash?.myCertifications ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader title={`Hello, ${user?.name}`} description="Your projects and certifications at a glance." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="My Projects" value={myProjects.length} icon={FolderOpen} />
        <StatCard label="Certificates" value={myCerts} icon={Award} tone="accent" />
        <StatCard label="Profile Complete" value="✓" icon={GraduationCap} tone="success" />
      </div>
      <Card>
        <CardHeader><CardTitle>My Projects</CardTitle></CardHeader>
        <CardContent>
          {myProjects.length === 0
            ? <p className="text-sm text-muted-foreground">No projects assigned yet.</p>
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
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, FolderKanban, Cpu, ShieldCheck } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { api } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

const COLORS = ["hsl(222 68% 32%)","hsl(188 78% 41%)","hsl(152 60% 38%)","hsl(38 92% 50%)","hsl(0 75% 55%)","hsl(280 60% 50%)"];

export default function AdminDashboard() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [dash, setDash] = useState<any>(null);
  const [score, setScore] = useState<any>(null);

  useEffect(() => {
    api.get("/dashboard/admin")
      .then(r => setDash(r.data))
      .catch(() => toast({ title: "Failed to load dashboard", variant: "destructive" }));
    api.get("/technologies/score-summary")
      .then(r => setScore(r.data))
      .catch(() => {});
  }, []);

  const techChart = score?.breakdown
    ?.filter((t: any) => t.contribution > 0)
    .map((t: any) => ({ name: t.name, score: t.contribution })) ?? [];

  const statusData = [
    { name: "Active", value: dash?.activeProjects ?? 0 },
    { name: "Completed", value: dash?.completedProjects ?? 0 },
    { name: "Pending", value: (dash?.totalProjects ?? 0) - (dash?.activeProjects ?? 0) - (dash?.completedProjects ?? 0) },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Admin Dashboard" description="System-wide overview of users, projects and technology score." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="cursor-pointer" onClick={() => navigate("/admin/users")}>
          <StatCard label="Students" value={dash?.totalStudents ?? "—"} icon={Users} hint={`${dash?.totalStaff ?? 0} staff`} />
        </div>
        <div className="cursor-pointer" onClick={() => navigate("/admin/projects")}>
          <StatCard label="Projects" value={dash?.totalProjects ?? "—"} icon={FolderKanban} tone="accent" />
        </div>
        <div className="cursor-pointer" onClick={() => navigate("/admin/technologies")}>
          <StatCard label="University Tech Score" value={dash?.universityTechScore ?? "—"} icon={Cpu} tone="success" />
        </div>
        <div className="cursor-pointer" onClick={() => navigate("/admin/certifications")}>
          <StatCard label="Pending Certifications" value={dash?.pendingCertifications ?? "—"} icon={ShieldCheck} tone="warning" />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Top Technologies by Score</CardTitle></CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={techChart} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                <Bar dataKey="score" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Project Status</CardTitle></CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
                  {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
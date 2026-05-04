import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, FileText, Trash2, UploadCloud, Crown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { api } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { ROLES } from "@/constants";

const VALID_TRANSITIONS: Record<string, string[]> = {
  PROPOSED: ["ACTIVE"],
  ACTIVE: ["UNDER_REVIEW"],
  UNDER_REVIEW: ["COMPLETED", "ACTIVE"],
  COMPLETED: ["ARCHIVED"],
  ARCHIVED: [],
};

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [project, setProject] = useState<any>(null);

  const load = () =>
    api.get(`/projects/${id}`).then(r => setProject(r.data)).catch(() => {});

  useEffect(() => { load(); }, [id]);

  if (!project) return <div className="p-8 text-center text-muted-foreground">Loading...</div>;

  const isStaffOwner = user?.role === ROLES.STAFF;
  const canEditStatus = user?.role === ROLES.ADMIN || isStaffOwner;
  const nextStatuses = VALID_TRANSITIONS[project.status] ?? [];

  const updateStatus = async (status: string) => {
    try {
      await api.patch(`/projects/${id}/status?status=${status}`);
      toast({ title: "Status updated", description: status });
      load();
    } catch (e: any) {
      toast({ title: "Failed", description: e?.response?.data?.message, variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link to={user?.role === ROLES.ADMIN ? "/admin/projects" : user?.role === ROLES.STAFF ? "/staff/projects" : "/student/projects"}>
            <ArrowLeft className="mr-1.5 h-4 w-4" />Back
          </Link>
        </Button>
      </div>

      <PageHeader
        title={project.title}
        description={project.description}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={project.status} />
            {canEditStatus && nextStatuses.length > 0 && (
              <Select onValueChange={updateStatus}>
                <SelectTrigger className="h-9 w-48"><SelectValue placeholder="Change status" /></SelectTrigger>
                <SelectContent>
                  {nextStatuses.map(s => <SelectItem key={s} value={s}>{s.replace("_", " ")}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="members">Team ({project.members?.length ?? 0})</TabsTrigger>
              <TabsTrigger value="marks">Marks</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-4">
              <Card>
                <CardHeader><CardTitle>Project Information</CardTitle></CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div><span className="font-medium">Domain: </span>{project.domain ?? "—"}</div>
                  <div><span className="font-medium">Start: </span>{project.startDate ?? "—"}</div>
                  <div><span className="font-medium">End: </span>{project.endDate ?? "—"}</div>
                  <div><span className="font-medium">Staff: </span>{project.staffName}</div>
                  <div className="pt-2">{project.description}</div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="members" className="mt-4">
              <Card>
                <CardContent className="p-0">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
                      <tr>
                        <th className="px-4 py-2 text-left">Student</th>
                        <th className="px-4 py-2 text-left">Enrollment</th>
                        <th className="px-4 py-2 text-left">Role</th>
                        <th className="px-4 py-2 text-left">Marks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {project.members?.map((m: any) => (
                        <tr key={m.studentId} className="border-t border-border">
                          <td className="px-4 py-2 font-medium flex items-center gap-2">
                            {m.studentName}
                            {m.role === "LEADER" && <Crown className="h-4 w-4 text-amber-500" />}
                          </td>
                          <td className="px-4 py-2 text-muted-foreground">{m.enrollmentNo}</td>
                          <td className="px-4 py-2">
                            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${m.role === "LEADER" ? "bg-amber-100 text-amber-700" : "bg-muted text-muted-foreground"}`}>
                              {m.role}
                            </span>
                          </td>
                          <td className="px-4 py-2 font-semibold">{m.marks ?? "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="marks" className="mt-4">
              <Card>
                <CardContent className="p-0">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
                      <tr>
                        <th className="px-4 py-2 text-left">Student</th>
                        <th className="px-4 py-2 text-left">Marks /100</th>
                      </tr>
                    </thead>
                    <tbody>
                      {project.members?.map((m: any) => (
                        <tr key={m.studentId} className="border-t border-border">
                          <td className="px-4 py-2 font-medium">{m.studentName}</td>
                          <td className="px-4 py-2 font-semibold">{m.marks ?? "Not allocated"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Technologies</CardTitle></CardHeader>
            <CardContent className="flex flex-wrap gap-1.5">
              {project.technologies?.length > 0
                ? project.technologies.map((t: any) => (
                    <span key={t.techId} className="rounded-full border border-border bg-card px-2.5 py-0.5 text-xs">{t.name}</span>
                  ))
                : <p className="text-xs text-muted-foreground">No technologies tagged.</p>
              }
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
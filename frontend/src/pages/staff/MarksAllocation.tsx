import { useEffect, useState } from "react";
import { Loader2, CalendarDays } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/common/PageHeader";
import { api } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import { addDays, isWeekend, format, differenceInDays } from "date-fns";

function nextWorkingDay(date: Date): Date {
  while (isWeekend(date)) date = addDays(date, 1);
  return date;
}

function computeAssessmentDates(startDate: string, endDate: string) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const totalDays = differenceInDays(end, start);
  const mid = addDays(start, Math.floor(totalDays / 2));
  return {
    assessment1: format(nextWorkingDay(mid), "dd MMM yyyy"),
    assessment2: format(nextWorkingDay(end), "dd MMM yyyy"),
  };
}

export default function MarksAllocation() {
  const { toast } = useToast();
  const [projects, setProjects] = useState<any[]>([]);
  const [projectId, setProjectId] = useState<string>("");
  const [project, setProject] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [marks, setMarks] = useState<Record<number, { assessment1: number; assessment2: number }>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/projects").then(r => {
      setProjects(r.data);
      if (r.data.length > 0) setProjectId(String(r.data[0].projectId));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!projectId) return;
    api.get(`/projects/${projectId}`).then(r => {
      setProject(r.data);
      setMembers(r.data.members ?? []);
      const init: Record<number, { assessment1: number; assessment2: number }> = {};
      r.data.members?.forEach((m: any) => {
        init[m.studentId] = {
          assessment1: m.assessment1Marks ?? 0,
          assessment2: m.assessment2Marks ?? 0,
        };
      });
      setMarks(init);
    }).catch(() => {});
  }, [projectId]);

  const assessmentDates = project?.startDate && project?.endDate
    ? computeAssessmentDates(project.startDate, project.endDate)
    : null;

  const save = async (studentId: number) => {
    setSaving(true);
    try {
      await api.put(`/projects/${projectId}/members/${studentId}/marks`, {
        assessment1Marks: marks[studentId]?.assessment1 ?? 0,
        assessment2Marks: marks[studentId]?.assessment2 ?? 0,
      });
      toast({ title: "Marks saved" });
    } catch (e: any) {
      toast({ title: "Failed", description: e?.response?.data?.message, variant: "destructive" });
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Marks Allocation"
        description="Two assessments: Assessment 1 at mid-duration, Assessment 2 at end. Dates auto-skip weekends."
      />
      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="max-w-sm">
            <Select value={projectId} onValueChange={setProjectId}>
              <SelectTrigger><SelectValue placeholder="Select a project" /></SelectTrigger>
              <SelectContent>
                {projects.map(p => <SelectItem key={p.projectId} value={String(p.projectId)}>{p.title}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {assessmentDates && (
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm">
                <CalendarDays className="h-4 w-4 text-amber-600" />
                <span>Assessment 1: <strong>{assessmentDates.assessment1}</strong></span>
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm">
                <CalendarDays className="h-4 w-4 text-blue-600" />
                <span>Assessment 2: <strong>{assessmentDates.assessment2}</strong></span>
              </div>
            </div>
          )}

          {members.length === 0
            ? <p className="text-sm text-muted-foreground">No students assigned yet.</p>
            : <div className="overflow-hidden rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Domain</TableHead>
                      <TableHead>Assessment 1 /50</TableHead>
                      <TableHead>Assessment 2 /50</TableHead>
                      <TableHead>Total /100</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {members.map(m => {
                      const a1 = marks[m.studentId]?.assessment1 ?? 0;
                      const a2 = marks[m.studentId]?.assessment2 ?? 0;
                      return (
                        <TableRow key={m.studentId}>
                          <TableCell className="font-medium">{m.studentName}</TableCell>
                          <TableCell>
                            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${m.role === "LEADER" ? "bg-amber-100 text-amber-700" : "bg-muted text-muted-foreground"}`}>
                              {m.role}
                            </span>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">{m.domainRole ?? "—"}</TableCell>
                          <TableCell>
                            <Input type="number" min={0} max={50}
                              value={a1}
                              onChange={e => setMarks(prev => ({
                                ...prev,
                                [m.studentId]: { ...prev[m.studentId], assessment1: Number(e.target.value) }
                              }))}
                              className="h-9 w-20" />
                          </TableCell>
                          <TableCell>
                            <Input type="number" min={0} max={50}
                              value={a2}
                              onChange={e => setMarks(prev => ({
                                ...prev,
                                [m.studentId]: { ...prev[m.studentId], assessment2: Number(e.target.value) }
                              }))}
                              className="h-9 w-20" />
                          </TableCell>
                          <TableCell className="font-semibold text-center">{a1 + a2}</TableCell>
                          <TableCell>
                            <Button size="sm" variant="outline" disabled={saving} onClick={() => save(m.studentId)}>
                              {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : "Save"}
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
          }
        </CardContent>
      </Card>
    </div>
  );
}
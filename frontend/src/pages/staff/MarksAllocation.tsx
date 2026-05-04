import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/common/PageHeader";
import { api } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

export default function MarksAllocation() {
  const { toast } = useToast();
  const [projects, setProjects] = useState<any[]>([]);
  const [projectId, setProjectId] = useState<string>("");
  const [members, setMembers] = useState<any[]>([]);
  const [marks, setMarks] = useState<Record<number, number>>({});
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
      setMembers(r.data.members ?? []);
      const initialMarks: Record<number, number> = {};
      r.data.members?.forEach((m: any) => {
        initialMarks[m.studentId] = m.marks ?? 0;
      });
      setMarks(initialMarks);
    }).catch(() => {});
  }, [projectId]);

  const save = async (studentId: number) => {
    setSaving(true);
    try {
      await api.put(`/projects/${projectId}/members/${studentId}/marks`, {
        marks: marks[studentId] ?? 0,
      });
      toast({ title: "Marks saved" });
    } catch (e: any) {
      toast({ title: "Failed", description: e?.response?.data?.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Marks Allocation" description="Allocate marks (0–100) for project members." />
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
          {members.length === 0
            ? <p className="text-sm text-muted-foreground">No students assigned yet.</p>
            : <div className="overflow-hidden rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Enrollment No</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Marks /100</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {members.map(m => (
                      <TableRow key={m.studentId}>
                        <TableCell className="font-medium">{m.studentName}</TableCell>
                        <TableCell className="text-muted-foreground">{m.enrollmentNo}</TableCell>
                        <TableCell>
                          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${m.role === "LEADER" ? "bg-amber-100 text-amber-700" : "bg-muted text-muted-foreground"}`}>
                            {m.role}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number" min={0} max={100}
                            value={marks[m.studentId] ?? 0}
                            onChange={e => setMarks(prev => ({ ...prev, [m.studentId]: Number(e.target.value) }))}
                            className="h-9 w-24"
                          />
                        </TableCell>
                        <TableCell>
                          <Button size="sm" variant="outline" disabled={saving} onClick={() => save(m.studentId)}>
                            {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : "Save"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
          }
        </CardContent>
      </Card>
    </div>
  );
}
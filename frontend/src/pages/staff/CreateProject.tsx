import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Plus, Minus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/common/PageHeader";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/services/api";
import { addMonths, format, isWeekend, addDays } from "date-fns";

const DOMAIN_ROLES = [
  "Frontend", "Backend", "Full Stack", "Integration",
  "Testing / QA", "UI/UX Design", "Database", "DevOps",
  "Research", "Documentation",
];

// Clamp date to next Monday if on weekend
function nextWorkingDay(date: Date): Date {
  while (isWeekend(date)) date = addDays(date, 1);
  return date;
}

const schema = z.object({
  title: z.string().min(4).max(120),
  description: z.string().min(10),
  domain: z.string().min(2),
  startDate: z.string().min(1, "Start date required"),
  durationMonths: z.coerce.number().min(2).max(6),
});
type FormValues = z.infer<typeof schema>;

interface StudentAssignment {
  studentId: number;
  studentName: string;
  domainRole: string;
  isLeader: boolean;
}

export default function CreateProject() {
  const { toast } = useToast();
  const navigate = useNavigate();

  const [students, setStudents] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<StudentAssignment[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", description: "", domain: "", startDate: "", durationMonths: 3 },
  });

  useEffect(() => {
    api.get("/users/students").then(r => setStudents(r.data)).catch(() => {});
  }, []);

  // Compute end date from start + duration
  const startDate = form.watch("startDate");
  const durationMonths = form.watch("durationMonths");
  const computedEndDate = startDate
    ? format(nextWorkingDay(addMonths(new Date(startDate), Number(durationMonths))), "yyyy-MM-dd")
    : "";

  const toggleStudent = (s: any) => {
    setAssignments(prev => {
      const exists = prev.find(a => a.studentId === s.studentId);
      if (exists) return prev.filter(a => a.studentId !== s.studentId);
      return [...prev, { studentId: s.studentId, studentName: s.fullName, domainRole: "Frontend", isLeader: false }];
    });
  };

  const setLeader = (studentId: number) => {
    setAssignments(prev => prev.map(a => ({ ...a, isLeader: a.studentId === studentId })));
  };

  const setDomainRole = (studentId: number, role: string) => {
    setAssignments(prev => prev.map(a => a.studentId === studentId ? { ...a, domainRole: role } : a));
  };

  const onSubmit = async (v: FormValues) => {
    if (assignments.length === 0) {
      toast({ title: "No students assigned", variant: "destructive" });
      return;
    }
    if (!assignments.some(a => a.isLeader)) {
      toast({ title: "Please select a project leader", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const leader = assignments.find(a => a.isLeader)!;
      const res = await api.post("/projects", {
        title: v.title,
        description: v.description,
        domain: v.domain,
        startDate: v.startDate,
        endDate: computedEndDate,
        studentIds: assignments.map(a => a.studentId),
        leaderId: leader.studentId,
        memberDomains: assignments.map(a => ({ studentId: a.studentId, domainRole: a.domainRole })),
      });
      toast({ title: "Project created", description: v.title });
      navigate(`/projects/${res.data.projectId}`);
    } catch (e: any) {
      toast({ title: "Failed to create project", description: e?.response?.data?.message, variant: "destructive" });
    } finally { setSubmitting(false); }
  };

  const assignedIds = assignments.map(a => a.studentId);

  return (
    <div className="space-y-6">
      <PageHeader title="Create Project" description="Define a new project, assign students and their domain roles." />

      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-3">

        {/* LEFT — Project Details */}
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Project Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Title</Label>
              <Input {...form.register("title")} />
              {form.formState.errors.title && <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea rows={4} {...form.register("description")} />
              {form.formState.errors.description && <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Domain / Area</Label>
              <Input {...form.register("domain")} placeholder="e.g. Artificial Intelligence" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Start Date</Label>
                <Input type="date" {...form.register("startDate")} />
                {form.formState.errors.startDate && <p className="text-xs text-destructive">{form.formState.errors.startDate.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Duration (months) — min 2, max 6</Label>
                <Input type="number" min={2} max={6} {...form.register("durationMonths")} />
                {form.formState.errors.durationMonths && <p className="text-xs text-destructive">{form.formState.errors.durationMonths.message}</p>}
              </div>
            </div>
            {computedEndDate && (
              <p className="text-sm text-muted-foreground">
                📅 Computed end date (next working day): <strong>{computedEndDate}</strong>
              </p>
            )}

            <p className="text-xs text-muted-foreground pt-1">
              💡 Technologies are detected automatically from the files students upload in the project workspace.
            </p>
          </CardContent>
        </Card>

        {/* RIGHT — Students */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Assign Students & Domain Roles</CardTitle></CardHeader>
            <CardContent className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {students.map(s => {
                const assigned = assignedIds.includes(s.studentId);
                const assignment = assignments.find(a => a.studentId === s.studentId);
                return (
                  <div key={s.studentId}
                    className={`rounded border p-2 space-y-2 transition-colors ${assigned ? "border-primary bg-primary/5" : ""}`}>
                    <div className="flex items-center justify-between">
                      <button type="button" onClick={() => toggleStudent(s)}
                        className={`text-sm font-medium ${assigned ? "text-primary" : "text-foreground"}`}>
                        {assigned ? "✓ " : "+ "}{s.fullName}
                        <span className="text-xs text-muted-foreground ml-1">({s.enrollmentNo})</span>
                      </button>
                      {assigned && (
                        <label className="flex items-center gap-1 text-xs cursor-pointer">
                          <input type="radio" name="leader"
                            checked={assignment?.isLeader ?? false}
                            onChange={() => setLeader(s.studentId)} />
                          Leader
                        </label>
                      )}
                    </div>

                    {assigned && (
                      <Select value={assignment?.domainRole ?? "Frontend"}
                        onValueChange={v => setDomainRole(s.studentId, v)}>
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue placeholder="Domain role" />
                        </SelectTrigger>
                        <SelectContent>
                          {DOMAIN_ROLES.map(r => (
                            <SelectItem key={r} value={r} className="text-xs">{r}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                );
              })}
              {students.length === 0 && (
                <p className="text-xs text-muted-foreground">No students available.</p>
              )}
            </CardContent>
          </Card>

          {assignments.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-sm">Team Summary</CardTitle></CardHeader>
              <CardContent className="space-y-1">
                {assignments.map(a => (
                  <div key={a.studentId} className="flex justify-between text-xs">
                    <span>{a.studentName} {a.isLeader && "👑"}</span>
                    <span className="text-muted-foreground">{a.domainRole}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Project
          </Button>
        </div>
      </form>
    </div>
  );
}
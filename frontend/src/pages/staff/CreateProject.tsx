import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/common/PageHeader";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/services/api";

const schema = z.object({
  title: z.string().min(4).max(120),
  description: z.string().min(10),
  domain: z.string().min(2),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function CreateProject() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [technologies, setTechnologies] = useState<any[]>([]);
  const [selectedTechs, setSelectedTechs] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", description: "", domain: "", startDate: "", endDate: "" },
  });

  useEffect(() => {
    api.get("/technologies").then(r => setTechnologies(r.data)).catch(() => {});
  }, []);

  const toggleTech = (id: number) =>
    setSelectedTechs(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const onSubmit = async (v: FormValues) => {
    setSubmitting(true);
    try {
      const res = await api.post("/projects", {
        ...v,
        technologyIds: selectedTechs,
        startDate: v.startDate || null,
        endDate: v.endDate || null,
      });
      toast({ title: "Project created", description: v.title });
      navigate(`/projects/${res.data.projectId}`);
    } catch (e: any) {
      toast({ title: "Failed to create project", description: e?.response?.data?.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Create Project" description="Define a new academic project and pick technologies." />
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-3">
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
              <Textarea rows={5} {...form.register("description")} />
              {form.formState.errors.description && <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Domain</Label>
              <Input {...form.register("domain")} placeholder="e.g. Artificial Intelligence" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Start Date</Label>
                <Input type="date" {...form.register("startDate")} />
              </div>
              <div className="space-y-1.5">
                <Label>End Date</Label>
                <Input type="date" {...form.register("endDate")} />
              </div>
            </div>
          </CardContent>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Technologies</CardTitle></CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {technologies.map(t => {
                const on = selectedTechs.includes(t.techId);
                return (
                  <button type="button" key={t.techId}
                    onClick={() => toggleTech(t.techId)}
                    className={`rounded-full border px-3 py-1 text-xs transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary"}`}>
                    {t.name}
                  </button>
                );
              })}
              {technologies.length === 0 && <p className="text-xs text-muted-foreground">No technologies yet. Admin adds them.</p>}
            </CardContent>
          </Card>
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Project
          </Button>
        </div>
      </form>
    </div>
  );
}
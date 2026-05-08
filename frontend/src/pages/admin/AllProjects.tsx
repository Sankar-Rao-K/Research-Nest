import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, ExternalLink, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { api } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

export default function AllProjects() {
  const { toast } = useToast();
  const [projects, setProjects]     = useState<any[]>([]);
  const [q, setQ]                   = useState("");
  const [deletePending, setDeletePending] = useState<{ id: number; title: string } | null>(null);

  const load = () =>
    api.get("/projects")
      .then(r => setProjects(r.data))
      .catch(() => toast({ title: "Failed to load projects", variant: "destructive" }));

  useEffect(() => { load(); }, []);

  const filtered = projects.filter(p =>
    `${p.title} ${p.staffName} ${p.domain ?? ""}`.toLowerCase().includes(q.toLowerCase())
  );

  const doDelete = async () => {
    if (!deletePending) return;
    try {
      await api.delete(`/projects/${deletePending.id}`);
      toast({ title: "Project deleted", description: deletePending.title });
      load();
    } catch (e: any) {
      toast({ title: "Delete failed", description: e?.response?.data?.message, variant: "destructive" });
    }
    setDeletePending(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="All Projects" description="Every project across the institution." />
      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search by title, staff, domain…"
              value={q}
              onChange={e => setQ(e.target.value)}
            />
          </div>

          <div className="overflow-hidden rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Mentor</TableHead>
                  <TableHead>Domain</TableHead>
                  <TableHead>Members</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(p => (
                  <TableRow key={p.projectId}>
                    <TableCell className="font-medium">{p.title}</TableCell>
                    <TableCell className="text-muted-foreground">{p.staffName}</TableCell>
                    <TableCell className="text-muted-foreground">{p.domain ?? "—"}</TableCell>
                    <TableCell>{p.members?.length ?? 0}</TableCell>
                    <TableCell><StatusBadge status={p.status} /></TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/projects/${p.projectId}`}
                          className="inline-flex items-center text-sm text-primary hover:underline"
                        >
                          View<ExternalLink className="ml-1 h-3.5 w-3.5" />
                        </Link>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setDeletePending({ id: p.projectId, title: p.title })}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="py-8 text-center text-sm text-muted-foreground">
                      No projects found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!deletePending}
        onOpenChange={v => !v && setDeletePending(null)}
        title="Delete Project?"
        description={`"${deletePending?.title}" will be permanently deleted along with all its members and file records. This cannot be undone.`}
        confirmLabel="Delete Project"
        destructive
        onConfirm={doDelete}
      />
    </div>
  );
}
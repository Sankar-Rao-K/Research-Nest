import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { api } from "@/services/api";

export default function StaffProjects() {
  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    api.get("/projects").then(r => setProjects(r.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="All Projects"
        description="Projects you are supervising."
        actions={
          <Button asChild>
            <Link to="/staff/projects/new">
              <Plus className="mr-1.5 h-4 w-4" />New Project
            </Link>
          </Button>
        }
      />
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Domain</TableHead>
                <TableHead>Members</TableHead>
                <TableHead>Status</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map(p => (
                <TableRow key={p.projectId}>
                  <TableCell className="font-medium">{p.title}</TableCell>
                  <TableCell className="text-muted-foreground">{p.domain ?? "—"}</TableCell>
                  <TableCell>{p.members?.length ?? 0}</TableCell>
                  <TableCell><StatusBadge status={p.status} /></TableCell>
                  <TableCell className="text-right">
                    <Link to={`/projects/${p.projectId}`}
                      className="text-sm text-primary hover:underline">Open</Link>
                  </TableCell>
                </TableRow>
              ))}
              {projects.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-sm text-muted-foreground">
                    No projects yet. Click "New Project" to create one.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
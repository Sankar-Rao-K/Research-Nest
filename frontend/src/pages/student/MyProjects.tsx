import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { FolderOpen } from "lucide-react";
import { api } from "@/services/api";

export default function MyProjects() {
  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    api.get("/projects").then(r => setProjects(r.data)).catch(() => {});
  }, []);

  if (projects.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="My Projects" />
        <EmptyState icon={FolderOpen} title="No projects assigned" description="Once your faculty assigns you to a project, it will appear here." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="My Projects" description="Projects you're collaborating on." />
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Faculty</TableHead>
                <TableHead>Domain</TableHead>
                <TableHead>Status</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map(p => (
                <TableRow key={p.projectId}>
                  <TableCell className="font-medium">{p.title}</TableCell>
                  <TableCell className="text-muted-foreground">{p.staffName}</TableCell>
                  <TableCell>{p.domain ?? "—"}</TableCell>
                  <TableCell><StatusBadge status={p.status} /></TableCell>
                  <TableCell className="text-right">
                    <Link to={`/projects/${p.projectId}`} className="text-sm text-primary hover:underline">Workspace</Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
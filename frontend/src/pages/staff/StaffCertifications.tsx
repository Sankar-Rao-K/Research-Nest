import { useEffect, useState } from "react";
import { Award, Bell } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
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

export default function StaffCertifications() {
  const { toast } = useToast();
  const [certs, setCerts] = useState<any[]>([]);
  const [endorsePending, setEndorsePending] = useState<number | null>(null);

  const load = () =>
    api.get("/certifications")
      .then(r => setCerts(r.data))
      .catch(() => toast({ title: "Failed to load", variant: "destructive" }));

  useEffect(() => { load(); }, []);

  const doEndorse = async () => {
    if (!endorsePending) return;
    try {
      await api.put(`/certifications/${endorsePending}/endorse`);
      toast({ title: "Certification endorsed", description: "Sent to admin for approval. Admin has been notified." });
      load();
    } catch (e: any) {
      toast({ title: "Failed", description: e?.response?.data?.message, variant: "destructive" });
    }
    setEndorsePending(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Certifications"
        description="Review completed projects and endorse certificates. Once endorsed, admin will approve and generate individual certificates."
      />
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Enrollment No</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Cert ID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {certs.map(c => (
                <TableRow key={c.certId}>
                  <TableCell className="font-medium">{c.studentName}</TableCell>
                  <TableCell className="font-mono text-xs">{c.enrollmentNo}</TableCell>
                  <TableCell className="text-muted-foreground">{c.projectTitle}</TableCell>
                  <TableCell className="font-mono text-xs">{c.certUniqueId}</TableCell>
                  <TableCell><StatusBadge status={c.status} /></TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="ghost"
                      disabled={c.status !== "PENDING"}
                      onClick={() => setEndorsePending(c.certId)}>
                      <Award className="mr-1.5 h-4 w-4" />Endorse
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {certs.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-sm text-muted-foreground">
                    No certifications yet. They appear when a project is marked Completed.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!endorsePending}
        onOpenChange={v => !v && setEndorsePending(null)}
        title="Endorse this Certificate?"
        description="By endorsing, you confirm the project is successfully completed. The admin will be notified to give final approval."
        confirmLabel="Endorse"
        destructive={false}
        onConfirm={doEndorse}
      />
    </div>
  );
}
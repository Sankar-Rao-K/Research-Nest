import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { api } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

export default function CertificationApproval() {
  const { toast } = useToast();
  const [certs, setCerts] = useState<any[]>([]);

  const load = () =>
    api.get("/certifications")
      .then(r => setCerts(r.data))
      .catch(() => toast({ title: "Failed to load certifications", variant: "destructive" }));

  useEffect(() => { load(); }, []);

  const approve = async (id: number) => {
    try {
      await api.put(`/certifications/${id}/approve`);
      toast({ title: "Certification approved" });
      load();
    } catch (e: any) {
      toast({ title: "Failed", description: e?.response?.data?.message, variant: "destructive" });
    }
  };

  const reject = async (id: number) => {
    try {
      await api.put(`/certifications/${id}/reject`, { reason: "Rejected by admin" });
      toast({ title: "Certification rejected" });
      load();
    } catch (e: any) {
      toast({ title: "Failed", description: e?.response?.data?.message, variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Certification Approval" description="Review staff-endorsed certifications and approve issuance." />
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Endorsed By</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {certs.map(c => (
                <TableRow key={c.certId}>
                  <TableCell className="font-medium">{c.studentName}</TableCell>
                  <TableCell className="text-muted-foreground">{c.projectTitle}</TableCell>
                  <TableCell>{c.endorsedBy ?? "—"}</TableCell>
                  <TableCell><StatusBadge status={c.status} /></TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="ghost" className="text-green-600"
                      disabled={c.status !== "ENDORSED"}
                      onClick={() => approve(c.certId)}>
                      <Check className="mr-1 h-4 w-4" />Approve
                    </Button>
                    <Button size="sm" variant="ghost" className="text-destructive"
                      disabled={c.status === "APPROVED" || c.status === "REJECTED"}
                      onClick={() => reject(c.certId)}>
                      <X className="mr-1 h-4 w-4" />Reject
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {certs.length === 0 && (
                <TableRow><TableCell colSpan={5} className="py-8 text-center text-sm text-muted-foreground">No certifications found.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
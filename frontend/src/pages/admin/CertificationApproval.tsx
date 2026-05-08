import { useEffect, useState } from "react";
import { Check, X, Eye } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { api } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

// College logo as public path – place the logo at frontend/public/college_logo.png
const COLLEGE_LOGO = "/college_logo.png";

function CertificatePreview({ cert }: { cert: any }) {
  return (
    <div
      id="cert-preview"
      style={{
        width: 900, height: 630, position: "relative",
        background: "linear-gradient(135deg, #0a1f5c 0%, #0a1f5c 8%, #fff 8%, #fff 92%, #0a1f5c 92%)",
        border: "10px solid #b8952a", fontFamily: "Georgia, serif",
        padding: 40, boxSizing: "border-box",
      }}
    >
      {/* Gold inner border */}
      <div style={{
        position: "absolute", inset: 18,
        border: "3px solid #b8952a", pointerEvents: "none",
      }} />

      {/* Header row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <img src={COLLEGE_LOGO} alt="College Logo" style={{ height: 80, objectFit: "contain" }} />
        <div style={{ textAlign: "center", flex: 1, padding: "0 16px" }}>
          <div style={{ color: "#0a1f5c", fontWeight: "bold", fontSize: 16, letterSpacing: 1 }}>
            GOVERNMENT POLYTECHNIC, ANAKAPALLI
          </div>
          <div style={{ color: "#555", fontSize: 11, marginTop: 2 }}>
            (NBA Accredited) — Knowledge Is Power
          </div>
        </div>
        {/* Right placeholder for additional logo/seal */}
        <div style={{ width: 80 }} />
      </div>

      <hr style={{ borderColor: "#b8952a", margin: "8px 0" }} />

      {/* Title */}
      <div style={{ textAlign: "center", margin: "18px 0 10px" }}>
        <div style={{
          fontFamily: "'MedievalSharp', 'Old English Text MT', cursive, serif",
          fontSize: 38, color: "#0a1f5c", letterSpacing: 2,
        }}>
          Certificate of Project Completion
        </div>
      </div>

      {/* Body */}
      <div style={{ textAlign: "center", fontSize: 14, color: "#333", lineHeight: 2 }}>
        <div>This is to certify that</div>
        <div style={{ fontSize: 22, color: "#0a1f5c", fontWeight: "bold", margin: "4px 0" }}>
          {cert.studentName}
        </div>
        <div style={{ fontSize: 12, color: "#555" }}>
          (Enrollment No: {cert.enrollmentNo})
        </div>
        <div style={{ marginTop: 8 }}>
          has successfully completed the project
        </div>
        <div style={{ fontSize: 18, fontWeight: "bold", color: "#b8952a", margin: "4px 0" }}>
          "{cert.projectTitle}"
        </div>
        <div>
          under the guidance of <strong>{cert.endorsedBy ?? "Faculty Mentor"}</strong>
        </div>
        <div style={{ fontSize: 12, color: "#777", marginTop: 4 }}>
          at Government Polytechnic, Anakapalli
        </div>
      </div>

      {/* Footer */}
      <div style={{
        position: "absolute", bottom: 50, left: 60, right: 60,
        display: "flex", justifyContent: "space-between", alignItems: "flex-end",
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ borderTop: "1px solid #333", paddingTop: 4, fontSize: 11 }}>
            {cert.endorsedBy ?? "Mentor Name"}
          </div>
          <div style={{ fontSize: 10, color: "#777" }}>Project Mentor</div>
        </div>
        <div style={{ textAlign: "center", fontSize: 10, color: "#777" }}>
          <div>Cert No: {cert.certUniqueId}</div>
          <div>Issued: {cert.issuedAt?.slice(0, 10) ?? "—"}</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ borderTop: "1px solid #333", paddingTop: 4, fontSize: 11 }}>Principal</div>
          <div style={{ fontSize: 10, color: "#777" }}>Government Polytechnic, Anakapalli</div>
        </div>
      </div>
    </div>
  );
}

export default function CertificationApproval() {
  const { toast } = useToast();
  const [certs, setCerts] = useState<any[]>([]);
  const [preview, setPreview] = useState<any | null>(null);

  const load = () =>
    api.get("/certifications")
      .then(r => setCerts(r.data))
      .catch(() => toast({ title: "Failed to load certifications", variant: "destructive" }));

  useEffect(() => { load(); }, []);

  const approve = async (id: number) => {
    try {
      await api.put(`/certifications/${id}/approve`);
      toast({ title: "Certification approved — certificate generated" });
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
      <PageHeader
        title="Certification Approval"
        description="Review endorsed certifications. After approval, individual certificates are generated for each student."
      />
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Enrollment No</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Mentor (Endorsed By)</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {certs.map(c => (
                <TableRow key={c.certId}>
                  <TableCell className="font-medium">{c.studentName}</TableCell>
                  <TableCell className="font-mono text-xs">{c.enrollmentNo}</TableCell>
                  <TableCell className="text-muted-foreground">{c.projectTitle}</TableCell>
                  <TableCell>{c.endorsedBy ?? "—"}</TableCell>
                  <TableCell><StatusBadge status={c.status} /></TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button size="sm" variant="ghost"
                      onClick={() => setPreview(c)}>
                      <Eye className="mr-1 h-4 w-4" />Preview
                    </Button>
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
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-sm text-muted-foreground">
                    No certifications found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Certificate Preview Dialog */}
      <Dialog open={!!preview} onOpenChange={v => !v && setPreview(null)}>
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle>Certificate Preview — {preview?.studentName}</DialogTitle>
          </DialogHeader>
          <div className="overflow-auto">
            {preview && <CertificatePreview cert={preview} />}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
import { useEffect, useState } from "react";
import { Download, Award } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { api } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

export default function MyCertificates() {
  const { toast } = useToast();
  const [certs, setCerts] = useState<any[]>([]);

  useEffect(() => {
    api.get("/certifications/my").then(r => setCerts(r.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader title="My Certificates" description="View and download your project certifications." />
      {certs.length === 0
        ? <EmptyState icon={Award} title="No certifications yet" description="Once a project is endorsed and approved, certificates appear here." />
        : <div className="grid gap-4 md:grid-cols-2">
            {certs.map(c => (
              <Card key={c.certId} className="overflow-hidden">
                <div className="bg-gradient-hero p-5 text-primary-foreground">
                  <Award className="h-7 w-7" />
                  <h3 className="mt-3 text-base font-semibold">{c.projectTitle}</h3>
                  <p className="text-xs text-primary-foreground/80">Awarded to {c.studentName}</p>
                  {c.certUniqueId && <p className="mt-1 font-mono text-xs text-primary-foreground/60">{c.certUniqueId}</p>}
                </div>
                <CardHeader className="flex-row items-center justify-between">
                  <CardTitle className="text-sm font-medium">Status</CardTitle>
                  <StatusBadge status={c.status} />
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">
                    {c.issuedAt ? `Issued ${c.issuedAt.slice(0, 10)}` : "Awaiting approval"}
                  </p>
                  <Button size="sm" className="mt-4 w-full"
                    disabled={c.status !== "APPROVED"}
                    onClick={() => toast({ title: "Downloading certificate", description: c.certUniqueId })}>
                    <Download className="mr-1.5 h-4 w-4" />Download PDF
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
      }
    </div>
  );
}
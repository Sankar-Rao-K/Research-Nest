import { useState } from "react";
import { UploadCloud, FileText, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/common/PageHeader";
import { useAuth } from "@/context/AuthContext";
import { mockProjects } from "@/services/mockData";
import { useToast } from "@/hooks/use-toast";

// Allowed file types as per SRS FR-FILE-01
const ALLOWED_TYPES = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "image/jpeg", "image/png", "application/zip",
  "application/x-zip-compressed"];
const ALLOWED_EXTENSIONS = ["pdf", "docx", "xlsx", "jpg", "jpeg", "png", "zip"];

// Max file size: 50MB as per SRS FR-FILE-02
const MAX_SIZE_MB = 50;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

function fmtSize(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FileUpload() {
  const { user } = useAuth();
  const { toast } = useToast();
  const my = mockProjects.filter((p) => p.memberIds.includes(user?.id ?? ""));
  const [projectId, setProjectId] = useState(my[0]?.id ?? "");
  const [files, setFiles] = useState<{ name: string; size: number; uploadedAt: string }[]>(
    my[0]?.files.map((f) => ({ name: f.name, size: f.size, uploadedAt: f.uploadedAt })) ?? []
  );

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files ?? []);
    if (!list.length) return;

    // Validate file size — SRS FR-FILE-02: max 50MB
    const oversized = list.filter((f) => f.size > MAX_SIZE_BYTES);
    if (oversized.length > 0) {
      toast({
        title: "File too large",
        description: `Max allowed size is ${MAX_SIZE_MB}MB. Remove: ${oversized.map((f) => f.name).join(", ")}`,
        variant: "destructive",
      });
      e.target.value = "";
      return;
    }

    // Validate file type — SRS FR-FILE-01
    const invalid = list.filter((f) => {
      const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
      return !ALLOWED_EXTENSIONS.includes(ext);
    });
    if (invalid.length > 0) {
      toast({
        title: "Unsupported file type",
        description: `Allowed: PDF, DOCX, XLSX, JPG, PNG, ZIP. Invalid: ${invalid.map((f) => f.name).join(", ")}`,
        variant: "destructive",
      });
      e.target.value = "";
      return;
    }

    const newOnes = list.map((f) => ({
      name: f.name,
      size: f.size,
      uploadedAt: new Date().toISOString().slice(0, 10),
    }));
    setFiles((p) => [...newOnes, ...p]);
    toast({ title: `${list.length} file(s) uploaded successfully` });
    e.target.value = "";
  };

  const remove = (name: string) => setFiles((p) => p.filter((f) => f.name !== name));

  return (
    <div className="space-y-6">
      <PageHeader title="Project Files" description="Upload deliverables for your projects." />
      <Card>
        <CardContent className="space-y-5 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Select
              value={projectId}
              onValueChange={(v) => {
                setProjectId(v);
                setFiles(my.find((p) => p.id === v)?.files.map((f) => ({ name: f.name, size: f.size, uploadedAt: f.uploadedAt })) ?? []);
              }}
            >
              <SelectTrigger className="sm:w-72">
                <SelectValue placeholder="Select project" />
              </SelectTrigger>
              <SelectContent>
                {my.map((p) => (<SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>

          <label
            htmlFor="file-input"
            className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 p-10 text-center transition-colors hover:border-primary hover:bg-primary-soft/40"
          >
            <UploadCloud className="h-8 w-8 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">Click to upload or drag and drop</p>
            {/* Fixed: was 25MB, SRS requires 50MB (FR-FILE-02) */}
            <p className="mt-1 text-xs text-muted-foreground">PDF, DOCX, XLSX, JPG, PNG, ZIP — max 50MB per file</p>
            <input id="file-input" type="file" multiple className="hidden" onChange={onPick} />
          </label>

          <div className="space-y-2">
            {files.length === 0 ? (
              <p className="text-sm text-muted-foreground">No files uploaded yet.</p>
            ) : (
              files.map((f) => (
                <div key={f.name} className="flex items-center justify-between rounded-md border border-border bg-card px-3 py-2">
                  <div className="flex items-center gap-3">
                    <div className="rounded bg-primary-soft p-2 text-primary">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{f.name}</p>
                      <p className="text-xs text-muted-foreground">{fmtSize(f.size)} · {f.uploadedAt}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="text-destructive" onClick={() => remove(f.name)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

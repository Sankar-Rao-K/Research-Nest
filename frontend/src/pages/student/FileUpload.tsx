import { useEffect, useState } from "react";
import { UploadCloud, FileText, Download } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/common/PageHeader";
import { api } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

const ALLOWED = ["pdf","docx","xlsx","jpg","jpeg","png","zip"];
const MAX_MB = 50;

function fmtSize(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FileUpload() {
  const { toast } = useToast();
  const [projects, setProjects] = useState<any[]>([]);
  const [projectId, setProjectId] = useState<string>("");
  const [files, setFiles] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api.get("/projects").then(r => {
      setProjects(r.data);
      if (r.data.length > 0) {
        setProjectId(String(r.data[0].projectId));
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!projectId) return;
    loadFiles();
  }, [projectId]);

  const loadFiles = () => {
    api.get(`/files/${projectId}`)
      .then(r => setFiles(r.data.files ?? []))
      .catch(() => {});
  };

  const onPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files ?? []);
    if (!list.length) return;

    // Validate size
    const oversized = list.filter(
      f => f.size > MAX_MB * 1024 * 1024);
    if (oversized.length > 0) {
      toast({ title: "File too large",
        description: `Max ${MAX_MB}MB per file`,
        variant: "destructive" });
      e.target.value = "";
      return;
    }

    // Validate type
    const invalid = list.filter(f => {
      const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
      return !ALLOWED.includes(ext);
    });
    if (invalid.length > 0) {
      toast({ title: "Unsupported file type",
        description: "Allowed: PDF, DOCX, XLSX, JPG, PNG, ZIP",
        variant: "destructive" });
      e.target.value = "";
      return;
    }

    setUploading(true);
    try {
      for (const file of list) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("projectId", projectId);
        // FIX BUG 1: Do NOT pass Content-Type manually.
        // Axios sets multipart/form-data with the correct boundary automatically.
        await api.post("/files/upload", formData);
      }
      toast({ title: `${list.length} file(s) uploaded` });
      loadFiles();
    } catch (e: any) {
      toast({ title: "Upload failed",
        description: e?.response?.data?.message,
        variant: "destructive" });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  // FIX BUG 2: Use authenticated Axios request instead of window.open.
  // window.open does not send the Authorization header, causing 401.
  const download = async (fileName: string) => {
    try {
      const res = await api.get(`/files/download/${projectId}/${fileName}`, {
        responseType: "blob",
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName.includes("_")
        ? fileName.substring(fileName.indexOf("_") + 1)
        : fileName;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast({ title: "Download failed", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Project Files"
        description="Upload deliverables for your projects." />
      <Card>
        <CardContent className="space-y-5 p-5">
          <div className="max-w-sm">
            <Select value={projectId}
              onValueChange={v => setProjectId(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select project" />
              </SelectTrigger>
              <SelectContent>
                {projects.map(p => (
                  <SelectItem key={p.projectId}
                    value={String(p.projectId)}>
                    {p.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Upload Zone */}
          <label htmlFor="file-input"
            className={`flex cursor-pointer flex-col
              items-center justify-center rounded-lg border-2
              border-dashed border-border bg-muted/30 p-10
              text-center transition-colors
              hover:border-primary hover:bg-primary-soft/40
              ${uploading ? "opacity-50 cursor-not-allowed" : ""}`}>
            <UploadCloud className="h-8 w-8 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">
              {uploading ? "Uploading..." :
                "Click to upload or drag and drop"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              PDF, DOCX, XLSX, JPG, PNG, ZIP — max 50MB
            </p>
            <input id="file-input" type="file" multiple
              className="hidden" onChange={onPick}
              disabled={uploading} />
          </label>

          {/* File List */}
          <div className="space-y-2">
            {files.length === 0
              ? <p className="text-sm text-muted-foreground">
                  No files uploaded yet.
                </p>
              : files.map(f => (
                  <div key={f.fileName}
                    className="flex items-center justify-between
                      rounded-md border border-border bg-card
                      px-3 py-2">
                    <div className="flex items-center gap-3">
                      <div className="rounded bg-primary-soft
                        p-2 text-primary">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {f.fileName.includes("_")
                            ? f.fileName.substring(
                                f.fileName.indexOf("_") + 1)
                            : f.fileName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {fmtSize(f.size)}
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm"
                      onClick={() => download(f.fileName)}>
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                ))
            }
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

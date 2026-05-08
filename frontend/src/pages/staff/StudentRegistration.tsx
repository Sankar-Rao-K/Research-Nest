import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Loader2, Upload, Edit2, CheckCircle2, XCircle, Download,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/services/api";
import * as XLSX from "xlsx";

// ── Single student schema ─────────────────────────────────────────────
const schema = z.object({
  fullName:     z.string().min(2).max(80),
  email:        z.string().email(),
  password:     z.string().min(6, "Min 6 characters"),
  enrollmentNo: z.string().min(3).max(20),
  department:   z.string().min(2),
  yearOfStudy:  z.coerce.number().min(1).max(3),
  phone:        z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

// ── Parsed row including ALL fields ──────────────────────────────────
interface ParsedStudent {
  slNo:         string;
  fullName:     string;
  enrollmentNo: string;
  email:        string;
  password:     string;
  department:   string;
  phone:        string;
  yearOfStudy:  number;
  status:       "ready" | "error";
  error?:       string;
}

// ── Flexible column header finder ────────────────────────────────────
function findCol(headers: string[], ...terms: string[]): number {
  for (const term of terms) {
    const idx = headers.findIndex(h =>
      String(h ?? "").toLowerCase().trim().includes(term.toLowerCase())
    );
    if (idx !== -1) return idx;
  }
  return -1;
}

// ── Parse one sheet into student rows (reads ALL fields) ──────────────
function parseSheet(
  sheet: XLSX.WorkSheet,
  fallbackYear: number,
  fallbackDept: string
): ParsedStudent[] {
  const raw: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });
  if (!raw.length) return [];

  // Find header row — first row mentioning name/pin/roll/email
  let hRow = 0;
  for (let i = 0; i < Math.min(10, raw.length); i++) {
    const joined = raw[i].join(" ").toLowerCase();
    if (
      joined.includes("name") || joined.includes("pin") ||
      joined.includes("roll") || joined.includes("email")
    ) { hRow = i; break; }
  }

  const headers = raw[hRow].map(h => String(h ?? ""));

  // Map every column flexibly
  const iSl    = findCol(headers, "sl", "s.no", "sno", "serial", "no.");
  const iPin   = findCol(headers, "pin number", "pin no", "pin", "enrollment", "roll no", "roll", "regd", "reg no", "id no");
  const iName  = findCol(headers, "name of the student", "student name", "name");
  const iEmail = findCol(headers, "email", "mail", "e-mail");
  const iPass  = findCol(headers, "password", "pass");
  const iDept  = findCol(headers, "department", "dept", "branch", "trade", "course");
  const iPhone = findCol(headers, "phone", "mobile", "contact", "ph no", "cell");
  const iYear  = findCol(headers, "year", "sem", "semester", "yr");

  const results: ParsedStudent[] = [];

  for (let i = hRow + 1; i < raw.length; i++) {
    const row = raw[i];

    const fullName    = iName  >= 0 ? String(row[iName]  ?? "").trim() : "";
    const enrollmentNo= iPin   >= 0 ? String(row[iPin]   ?? "").trim() : "";
    const slNo        = iSl    >= 0 ? String(row[iSl]    ?? "").trim() : String(i - hRow);

    // Skip fully blank rows
    if (!fullName && !enrollmentNo) continue;

    // Validate required fields
    if (!fullName) {
      results.push({
        slNo, fullName, enrollmentNo, email: "", password: "",
        department: "", phone: "", yearOfStudy: fallbackYear,
        status: "error", error: "Name is missing",
      });
      continue;
    }
    if (!enrollmentNo) {
      results.push({
        slNo, fullName, enrollmentNo, email: "", password: "",
        department: "", phone: "", yearOfStudy: fallbackYear,
        status: "error", error: "Enrollment/Pin No is missing",
      });
      continue;
    }

    // Read optional fields — fall back to sensible defaults
    const rawEmail  = iEmail >= 0 ? String(row[iEmail] ?? "").trim() : "";
    const rawPass   = iPass  >= 0 ? String(row[iPass]  ?? "").trim() : "";
    const rawDept   = iDept  >= 0 ? String(row[iDept]  ?? "").trim() : "";
    const rawPhone  = iPhone >= 0 ? String(row[iPhone] ?? "").trim() : "";
    const rawYear   = iYear  >= 0 ? parseInt(String(row[iYear] ?? "")) : NaN;

    // Auto-fill if empty
    const finalEmail = rawEmail  || `${enrollmentNo.toLowerCase().replace(/[\s/]/g, "")}@gpa.edu.in`;
    const finalPass  = rawPass   || enrollmentNo;   // default password = pin number
    const finalDept  = rawDept   || fallbackDept;
    const finalYear  = (!isNaN(rawYear) && rawYear >= 1 && rawYear <= 3)
                        ? rawYear : fallbackYear;

    results.push({
      slNo, fullName, enrollmentNo,
      email:       finalEmail,
      password:    finalPass,
      department:  finalDept,
      phone:       rawPhone,
      yearOfStudy: finalYear,
      status: "ready",
    });
  }
  return results;
}

// ── Download sample Excel template ────────────────────────────────────
function downloadTemplate() {
  const ws = XLSX.utils.aoa_to_sheet([
    [
      "Sl.No", "Pin Number", "Name of the Student",
      "Email", "Password", "Department", "Phone", "Year",
    ],
    [
      "1", "22173-CM-001", "K. Vinaya Kumar",
      "vinaya@gpa.edu.in", "22173-CM-001", "DCME", "9876543210", "2",
    ],
    [
      "2", "22173-CM-002", "A. Ravi Teja",
      "", "", "DCME", "", "2",
    ],
  ]);
  // Column widths
  ws["!cols"] = [
    {wch:6},{wch:16},{wch:24},{wch:24},{wch:14},{wch:12},{wch:13},{wch:5},
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Students");
  XLSX.writeFile(wb, "student_bulk_template.xlsx");
}

export default function StudentRegistration() {
  const { toast } = useToast();

  // ── Single register ──
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "", email: "", password: "",
      enrollmentNo: "", department: "", yearOfStudy: 1,
    },
  });

  const onSubmit = async (v: FormValues) => {
    setSubmitting(true);
    try {
      await api.post("/users/students", v);
      toast({ title: "Student registered", description: `${v.fullName} added.` });
      form.reset();
    } catch (e: any) {
      toast({
        title: "Failed",
        description: e?.response?.data?.message ?? "Error registering student",
        variant: "destructive",
      });
    } finally { setSubmitting(false); }
  };

  // ── Bulk upload ──
  const fileInputRef                            = useRef<HTMLInputElement>(null);
  const [bulkYear, setBulkYear]                 = useState("1");
  const [bulkDept, setBulkDept]                 = useState("");
  const [parsedRows, setParsedRows]             = useState<ParsedStudent[]>([]);
  const [fileName, setFileName]                 = useState("");
  const [uploading, setUploading]               = useState(false);
  const [uploadResults, setUploadResults]       = useState<{ success: number; failed: number } | null>(null);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setUploadResults(null);

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = new Uint8Array(ev.target!.result as ArrayBuffer);
        const wb   = XLSX.read(data, { type: "array" });
        const all: ParsedStudent[] = [];
        wb.SheetNames.forEach(name => {
          all.push(...parseSheet(wb.Sheets[name], parseInt(bulkYear), bulkDept));
        });
        setParsedRows(all);
        toast({ title: `Parsed ${all.length} rows from "${file.name}"` });
      } catch (err) {
        toast({ title: "Failed to read Excel", description: String(err), variant: "destructive" });
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = "";
  };

  const doBulkUpload = async () => {
    const ready = parsedRows.filter(r => r.status === "ready");
    if (!ready.length) {
      toast({ title: "No valid rows to upload", variant: "destructive" });
      return;
    }
    setUploading(true);
    let success = 0, failed = 0;
    for (const row of ready) {
      try {
        await api.post("/users/students", {
          fullName:     row.fullName,
          email:        row.email,
          password:     row.password,
          enrollmentNo: row.enrollmentNo,
          department:   row.department,
          yearOfStudy:  row.yearOfStudy,
          phone:        row.phone,
        });
        success++;
      } catch { failed++; }
    }
    setUploading(false);
    setUploadResults({ success, failed });
    toast({
      title: `Done: ${success} added, ${failed} skipped`,
      variant: failed > 0 ? "destructive" : "default",
    });
    if (success > 0) { setParsedRows([]); setFileName(""); }
  };

  // ── Edit student ──
  const [editStudents, setEditStudents]   = useState<any[]>([]);
  const [editTarget, setEditTarget]       = useState<any | null>(null);
  const [editData, setEditData]           = useState<Partial<FormValues>>({});
  const [confirmEdit, setConfirmEdit]     = useState(false);
  const [editQ, setEditQ]                 = useState("");

  const loadStudents = () =>
    api.get("/users/students")
      .then(r => setEditStudents(r.data))
      .catch(() => toast({ title: "Failed to load students", variant: "destructive" }));

  const doEdit = async () => {
    if (!editTarget) return;
    try {
      await api.put(`/users/students/${editTarget.studentId}`, editData);
      toast({ title: "Student updated" });
      loadStudents();
    } catch (e: any) {
      toast({ title: "Update failed", description: e?.response?.data?.message, variant: "destructive" });
    }
    setConfirmEdit(false);
    setEditTarget(null);
  };

  const filteredEdit = editStudents.filter(s =>
    `${s.fullName} ${s.enrollmentNo} ${s.department ?? ""}`.toLowerCase().includes(editQ.toLowerCase())
  );

  const readyCount = parsedRows.filter(r => r.status === "ready").length;
  const errorCount = parsedRows.filter(r => r.status === "error").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Management"
        description="Register individually, bulk upload from Excel, or edit existing student data."
      />

      <Tabs defaultValue="single">
        <TabsList>
          <TabsTrigger value="single">Register Single</TabsTrigger>
          <TabsTrigger value="bulk">Bulk Upload</TabsTrigger>
          <TabsTrigger value="edit" onClick={loadStudents}>Edit Student Data</TabsTrigger>
        </TabsList>

        {/* ════════════ SINGLE ════════════ */}
        <TabsContent value="single" className="mt-4">
          <Card className="max-w-2xl">
            <CardHeader><CardTitle>New Student</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Full Name *</Label>
                  <Input {...form.register("fullName")} placeholder="K. Vinaya Kumar" />
                  {form.formState.errors.fullName && (
                    <p className="text-xs text-destructive">{form.formState.errors.fullName.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label>Email *</Label>
                  <Input type="email" {...form.register("email")} placeholder="student@gpa.edu.in" />
                  {form.formState.errors.email && (
                    <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label>Password *</Label>
                  <Input type="password" {...form.register("password")} placeholder="Min 6 characters" />
                  {form.formState.errors.password && (
                    <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label>Enrollment / Pin Number *</Label>
                  <Input {...form.register("enrollmentNo")} placeholder="22173-CM-001" />
                  {form.formState.errors.enrollmentNo && (
                    <p className="text-xs text-destructive">{form.formState.errors.enrollmentNo.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label>Year of Pursuing *</Label>
                  <Select defaultValue="1" onValueChange={v => form.setValue("yearOfStudy", parseInt(v))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1st Year</SelectItem>
                      <SelectItem value="2">2nd Year</SelectItem>
                      <SelectItem value="3">3rd Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Department / Trade *</Label>
                  <Input {...form.register("department")} placeholder="DCME / DECE / DME…" />
                  {form.formState.errors.department && (
                    <p className="text-xs text-destructive">{form.formState.errors.department.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label>Phone (optional)</Label>
                  <Input {...form.register("phone")} placeholder="9876543210" />
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" disabled={submitting}>
                    {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Register Student
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ════════════ BULK UPLOAD ════════════ */}
        <TabsContent value="bulk" className="mt-4 space-y-4">
          <Card className="max-w-5xl">
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle>Bulk Student Upload</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Upload an Excel file. All fields are read automatically — missing ones are auto-generated.
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={downloadTemplate}>
                  <Download className="mr-1.5 h-4 w-4" />Download Template
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">

              {/* Format guide */}
              <div className="rounded border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800 space-y-2">
                <p className="font-semibold">📋 Supported Column Names (auto-detected, any order):</p>
                <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs">
                  <span><strong>Name*:</strong> "Name of the Student", "Student Name", "Name"</span>
                  <span><strong>Pin/Roll*:</strong> "Pin Number", "Enrollment", "Roll No", "Regd No"</span>
                  <span><strong>Email:</strong> "Email", "Mail" — <em>auto if missing</em></span>
                  <span><strong>Password:</strong> "Password", "Pass" — <em>defaults to Pin No</em></span>
                  <span><strong>Department:</strong> "Department", "Dept", "Branch", "Trade"</span>
                  <span><strong>Phone:</strong> "Phone", "Mobile", "Contact"</span>
                  <span><strong>Year:</strong> "Year", "Sem" — <em>uses fallback below if missing</em></span>
                  <span><strong>Sl.No:</strong> "Sl.No", "S.No", "Serial"</span>
                </div>
                <p className="text-xs">✅ Multiple sheets supported · * = required</p>
              </div>

              {/* Fallback controls */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Fallback Year of Pursuing <span className="text-muted-foreground">(used if not in sheet)</span></Label>
                  <Select value={bulkYear} onValueChange={setBulkYear}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1st Year</SelectItem>
                      <SelectItem value="2">2nd Year</SelectItem>
                      <SelectItem value="3">3rd Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Fallback Department <span className="text-muted-foreground">(used if not in sheet)</span></Label>
                  <Input
                    value={bulkDept}
                    onChange={e => setBulkDept(e.target.value)}
                    placeholder="DCME / DECE / DME…"
                  />
                </div>
              </div>

              {/* File picker */}
              <div className="space-y-1.5">
                <Label>Excel File (.xlsx / .xls)</Label>
                <label className="flex cursor-pointer items-center gap-4 rounded-lg border-2
                  border-dashed border-border bg-muted/30 px-6 py-5 transition
                  hover:border-primary hover:bg-primary/5">
                  <Upload className="h-6 w-6 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-sm font-medium">
                      {fileName ? fileName : "Click to choose Excel file"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      .xlsx or .xls · All sheets will be processed
                    </p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls"
                    className="hidden"
                    onChange={onFileChange}
                  />
                </label>
              </div>

              {/* Preview table — shows ALL fields */}
              {parsedRows.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-4 text-sm font-medium">
                    <span className="flex items-center gap-1.5 text-green-600">
                      <CheckCircle2 className="h-4 w-4" />{readyCount} ready
                    </span>
                    {errorCount > 0 && (
                      <span className="flex items-center gap-1.5 text-destructive">
                        <XCircle className="h-4 w-4" />{errorCount} with errors
                      </span>
                    )}
                  </div>

                  <div className="max-h-80 overflow-auto rounded-lg border border-border">
                    <table className="w-full text-xs">
                      <thead className="sticky top-0 bg-muted text-muted-foreground z-10">
                        <tr>
                          <th className="px-3 py-2 text-left whitespace-nowrap">Sl</th>
                          <th className="px-3 py-2 text-left whitespace-nowrap">Pin / Enrollment</th>
                          <th className="px-3 py-2 text-left whitespace-nowrap">Full Name</th>
                          <th className="px-3 py-2 text-left whitespace-nowrap">Email</th>
                          <th className="px-3 py-2 text-left whitespace-nowrap">Password</th>
                          <th className="px-3 py-2 text-left whitespace-nowrap">Dept</th>
                          <th className="px-3 py-2 text-left whitespace-nowrap">Phone</th>
                          <th className="px-3 py-2 text-left whitespace-nowrap">Year</th>
                          <th className="px-3 py-2 text-left whitespace-nowrap">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {parsedRows.map((r, i) => (
                          <tr
                            key={i}
                            className={`border-t border-border ${r.status === "error" ? "bg-red-50" : i % 2 === 0 ? "" : "bg-muted/20"}`}
                          >
                            <td className="px-3 py-1.5 text-muted-foreground">{r.slNo}</td>
                            <td className="px-3 py-1.5 font-mono font-medium">{r.enrollmentNo}</td>
                            <td className="px-3 py-1.5 font-medium whitespace-nowrap">{r.fullName}</td>
                            <td className="px-3 py-1.5 text-muted-foreground max-w-[160px] truncate" title={r.email}>
                              {r.email}
                              {!r.email.includes("@") || r.email.endsWith("@gpa.edu.in") ? (
                                <span className="ml-1 text-amber-500 text-[10px]">(auto)</span>
                              ) : null}
                            </td>
                            <td className="px-3 py-1.5 font-mono">
                              {r.password === r.enrollmentNo
                                ? <span className="text-muted-foreground italic">= pin no</span>
                                : "••••••"}
                            </td>
                            <td className="px-3 py-1.5">{r.department || <span className="text-amber-500">missing</span>}</td>
                            <td className="px-3 py-1.5 text-muted-foreground">{r.phone || "—"}</td>
                            <td className="px-3 py-1.5 text-center">{r.yearOfStudy}</td>
                            <td className="px-3 py-1.5 whitespace-nowrap">
                              {r.status === "ready"
                                ? <span className="text-green-600 font-medium">✓ Ready</span>
                                : <span className="text-destructive">{r.error}</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <Button
                    onClick={doBulkUpload}
                    disabled={uploading || readyCount === 0}
                  >
                    {uploading
                      ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Uploading…</>
                      : <><Upload className="mr-2 h-4 w-4" />Upload {readyCount} Student{readyCount !== 1 ? "s" : ""}</>
                    }
                  </Button>
                </div>
              )}

              {/* Result */}
              {uploadResults && (
                <div className={`rounded-lg border px-4 py-3 text-sm ${
                  uploadResults.failed > 0
                    ? "border-amber-200 bg-amber-50 text-amber-800"
                    : "border-green-200 bg-green-50 text-green-800"
                }`}>
                  ✅ <strong>{uploadResults.success}</strong> students added successfully.
                  {uploadResults.failed > 0 && (
                    <span className="text-destructive ml-1">
                      ❌ {uploadResults.failed} skipped (duplicate email/enrollment or errors).
                    </span>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ════════════ EDIT ════════════ */}
        <TabsContent value="edit" className="mt-4 space-y-4">
          <Card>
            <CardHeader><CardTitle>Edit Student Personal Data</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Input
                placeholder="Search by name, enrollment, department…"
                value={editQ}
                onChange={e => setEditQ(e.target.value)}
                className="max-w-sm"
              />
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {filteredEdit.map(s => (
                  <div key={s.userId} className="flex items-center justify-between rounded border p-3">
                    <div>
                      <p className="font-medium text-sm">{s.fullName}</p>
                      <p className="text-xs text-muted-foreground">
                        {s.enrollmentNo} · {s.department} · Year {s.yearOfStudy}
                      </p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => {
                      setEditTarget(s);
                      setEditData({
                        fullName:    s.fullName,
                        department:  s.department,
                        phone:       s.phone ?? "",
                        yearOfStudy: s.yearOfStudy,
                      });
                    }}>
                      <Edit2 className="mr-1.5 h-4 w-4" />Edit
                    </Button>
                  </div>
                ))}
                {filteredEdit.length === 0 && (
                  <p className="py-4 text-center text-sm text-muted-foreground">No students found.</p>
                )}
              </div>
            </CardContent>
          </Card>

          {editTarget && (
            <Card className="max-w-lg">
              <CardHeader><CardTitle>Editing: {editTarget.fullName}</CardTitle></CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Full Name</Label>
                  <Input value={editData.fullName ?? ""}
                    onChange={e => setEditData(p => ({ ...p, fullName: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label>Department</Label>
                  <Input value={editData.department ?? ""}
                    onChange={e => setEditData(p => ({ ...p, department: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label>Phone</Label>
                  <Input value={editData.phone ?? ""}
                    onChange={e => setEditData(p => ({ ...p, phone: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label>Year of Pursuing</Label>
                  <Select
                    value={String(editData.yearOfStudy ?? 1)}
                    onValueChange={v => setEditData(p => ({ ...p, yearOfStudy: parseInt(v) }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1st Year</SelectItem>
                      <SelectItem value="2">2nd Year</SelectItem>
                      <SelectItem value="3">3rd Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="sm:col-span-2 flex gap-2">
                  <Button onClick={() => setConfirmEdit(true)}>Save Changes</Button>
                  <Button variant="ghost" onClick={() => setEditTarget(null)}>Cancel</Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={confirmEdit}
        onOpenChange={v => !v && setConfirmEdit(false)}
        title="Confirm Data Change"
        description={`Update personal data for "${editTarget?.fullName}"? This takes effect immediately.`}
        confirmLabel="Yes, Update"
        destructive={false}
        onConfirm={doEdit}
      />
    </div>
  );
}
import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, Check, X, Download } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { api } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

/* ─── 60 predefined technologies with market-demand scores (1–100) ─── */
const PREDEFINED: { name: string; category: string; score: number }[] = [
  // Frontend
  { name:"React",            category:"Frontend",         score:95 },
  { name:"Next.js",          category:"Frontend",         score:90 },
  { name:"Vue.js",           category:"Frontend",         score:82 },
  { name:"Angular",          category:"Frontend",         score:78 },
  { name:"TypeScript",       category:"Frontend",         score:93 },
  { name:"Tailwind CSS",     category:"Frontend",         score:88 },
  { name:"HTML5 & CSS3",     category:"Frontend",         score:75 },
  { name:"Svelte",           category:"Frontend",         score:70 },
  { name:"Bootstrap",        category:"Frontend",         score:65 },
  { name:"jQuery",           category:"Frontend",         score:45 },
  // Backend
  { name:"Node.js",          category:"Backend",          score:92 },
  { name:"Spring Boot",      category:"Backend",          score:88 },
  { name:"Django",           category:"Backend",          score:80 },
  { name:"FastAPI",          category:"Backend",          score:85 },
  { name:"Express.js",       category:"Backend",          score:83 },
  { name:"Laravel",          category:"Backend",          score:72 },
  { name:"Flask",            category:"Backend",          score:74 },
  { name:"ASP.NET Core",     category:"Backend",          score:79 },
  { name:"Ruby on Rails",    category:"Backend",          score:60 },
  { name:"Go (Golang)",      category:"Backend",          score:87 },
  // Database
  { name:"PostgreSQL",       category:"Database",         score:91 },
  { name:"MySQL",            category:"Database",         score:85 },
  { name:"MongoDB",          category:"Database",         score:84 },
  { name:"Redis",            category:"Database",         score:86 },
  { name:"SQLite",           category:"Database",         score:65 },
  { name:"Elasticsearch",    category:"Database",         score:80 },
  { name:"Firebase",         category:"Database",         score:77 },
  { name:"Cassandra",        category:"Database",         score:72 },
  { name:"Oracle DB",        category:"Database",         score:70 },
  { name:"MS SQL Server",    category:"Database",         score:75 },
  // AI / ML
  { name:"Python",           category:"AI / ML",          score:97 },
  { name:"TensorFlow",       category:"AI / ML",          score:88 },
  { name:"PyTorch",          category:"AI / ML",          score:90 },
  { name:"Scikit-learn",     category:"AI / ML",          score:84 },
  { name:"OpenCV",           category:"AI / ML",          score:78 },
  { name:"Hugging Face",     category:"AI / ML",          score:85 },
  { name:"LangChain",        category:"AI / ML",          score:82 },
  { name:"Keras",            category:"AI / ML",          score:80 },
  { name:"NLTK",             category:"AI / ML",          score:70 },
  { name:"Pandas / NumPy",   category:"AI / ML",          score:89 },
  // DevOps / Cloud
  { name:"Docker",           category:"DevOps / Cloud",   score:93 },
  { name:"Kubernetes",       category:"DevOps / Cloud",   score:90 },
  { name:"AWS",              category:"DevOps / Cloud",   score:95 },
  { name:"Azure",            category:"DevOps / Cloud",   score:89 },
  { name:"Google Cloud",     category:"DevOps / Cloud",   score:87 },
  { name:"GitHub Actions",   category:"DevOps / Cloud",   score:85 },
  { name:"Jenkins",          category:"DevOps / Cloud",   score:72 },
  { name:"Terraform",        category:"DevOps / Cloud",   score:83 },
  { name:"Ansible",          category:"DevOps / Cloud",   score:74 },
  { name:"Linux / Bash",     category:"DevOps / Cloud",   score:82 },
  // Mobile
  { name:"React Native",     category:"Mobile",           score:85 },
  { name:"Flutter",          category:"Mobile",           score:87 },
  { name:"Android (Java/Kotlin)", category:"Mobile",      score:83 },
  { name:"iOS (Swift)",      category:"Mobile",           score:80 },
  // Networking / Embedded
  { name:"Arduino",          category:"Embedded / IoT",   score:72 },
  { name:"Raspberry Pi",     category:"Embedded / IoT",   score:74 },
  { name:"MQTT",             category:"Embedded / IoT",   score:68 },
  { name:"ESP32 / ESP8266",  category:"Embedded / IoT",   score:70 },
  // Tools
  { name:"GraphQL",          category:"API / Tools",      score:82 },
  { name:"REST APIs",        category:"API / Tools",      score:88 },
  { name:"WebSockets",       category:"API / Tools",      score:78 },
];

interface Tech { techId: number; name: string; category: string; scoreWeight: number; }
interface EditState { name: string; category: string; score: number; }

export default function TechnologyManagement() {
  const { toast } = useToast();
  const [techs, setTechs]         = useState<Tech[]>([]);
  const [totalScore, setTotalScore] = useState(0);
  const [search, setSearch]       = useState("");
  const [filterCat, setFilterCat] = useState("All");

  // Add form
  const [name, setName]           = useState("");
  const [category, setCategory]   = useState("");
  const [score, setScore]         = useState(50);

  // Edit
  const [editingId, setEditingId]   = useState<number | null>(null);
  const [editState, setEditState]   = useState<EditState>({ name: "", category: "", score: 0 });

  // Delete
  const [deletePending, setDeletePending] = useState<number | null>(null);

  // Seed progress
  const [seeding, setSeeding]     = useState(false);

  const load = () => {
    api.get("/technologies").then(r => setTechs(r.data)).catch(() => {});
    api.get("/technologies/score-summary").then(r => setTotalScore(r.data.universityTechScore ?? 0)).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  const categories = ["All", ...Array.from(new Set(techs.map(t => t.category))).sort()];

  const filtered = techs.filter(t => {
    const matchQ   = `${t.name} ${t.category}`.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === "All" || t.category === filterCat;
    return matchQ && matchCat;
  });

  /* ── Add single ── */
  const add = async () => {
    if (!name.trim() || !category.trim()) {
      toast({ title: "Fill in name and category", variant: "destructive" }); return;
    }
    if (score < 1 || score > 100) {
      toast({ title: "Score must be 1–100", variant: "destructive" }); return;
    }
    try {
      await api.post("/technologies", { name: name.trim(), category: category.trim(), scoreWeight: score });
      toast({ title: `${name} added (score ${score})` });
      setName(""); setCategory(""); setScore(50);
      load();
    } catch (e: any) {
      toast({ title: "Failed", description: e?.response?.data?.message, variant: "destructive" });
    }
  };

  /* ── Seed 60 predefined ── */
  const seedAll = async () => {
    setSeeding(true);
    let added = 0, skipped = 0;
    for (const t of PREDEFINED) {
      try {
        await api.post("/technologies", { name: t.name, category: t.category, scoreWeight: t.score });
        added++;
      } catch { skipped++; } // already exists → skip
    }
    toast({ title: `Seeded ${added} technologies`, description: skipped > 0 ? `${skipped} already existed` : undefined });
    setSeeding(false);
    load();
  };

  /* ── Edit ── */
  const startEdit = (t: Tech) => {
    setEditingId(t.techId);
    setEditState({ name: t.name, category: t.category, score: t.scoreWeight });
  };
  const saveEdit = async (id: number) => {
    if (!editState.name.trim() || !editState.category.trim()) {
      toast({ title: "Name and category required", variant: "destructive" }); return;
    }
    if (editState.score < 1 || editState.score > 100) {
      toast({ title: "Score must be 1–100", variant: "destructive" }); return;
    }
    try {
      await api.put(`/technologies/${id}`, {
        name: editState.name.trim(),
        category: editState.category.trim(),
        scoreWeight: editState.score,
      });
      toast({ title: "Updated" });
      setEditingId(null);
      load();
    } catch (e: any) {
      toast({ title: "Failed", description: e?.response?.data?.message, variant: "destructive" });
    }
  };

  /* ── Delete ── */
  const doDelete = async () => {
    if (!deletePending) return;
    try {
      await api.delete(`/technologies/${deletePending}`);
      toast({ title: "Removed" });
      load();
    } catch (e: any) {
      toast({ title: "Cannot delete", description: e?.response?.data?.message, variant: "destructive" });
    }
    setDeletePending(null);
  };

  /* ── Score badge colour ── */
  function scoreBg(s: number) {
    if (s >= 85) return "bg-green-100 text-green-700";
    if (s >= 70) return "bg-blue-100 text-blue-700";
    if (s >= 50) return "bg-amber-100 text-amber-700";
    return "bg-red-100 text-red-700";
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Technology Management"
        description="Manage the technology catalogue with market-demand scores (1–100). Admin can edit any entry."
      />

      {/* Stats bar */}
      <div className="flex flex-wrap gap-4">
        <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-5 py-3">
          <div className="rounded-lg bg-primary p-2 text-primary-foreground">
            <span className="text-lg font-bold">{totalScore}</span>
          </div>
          <div>
            <p className="text-sm font-semibold">University Tech Score</p>
            <p className="text-xs text-muted-foreground">{techs.length} technologies in catalogue</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-5 py-3">
          <div className="rounded-lg bg-green-100 p-2 text-green-700">
            <span className="text-lg font-bold">{techs.filter(t=>t.scoreWeight>=85).length}</span>
          </div>
          <div>
            <p className="text-sm font-semibold">High Demand (≥85)</p>
            <p className="text-xs text-muted-foreground">Top market technologies</p>
          </div>
        </div>
        <div className="ml-auto flex items-center">
          <Button
            variant="outline"
            onClick={seedAll}
            disabled={seeding}
            className="gap-2"
          >
            <Download className="h-4 w-4"/>
            {seeding ? "Loading defaults…" : `Load 60 Default Technologies`}
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="space-y-5 p-5">
          {/* Add form */}
          <div>
            <p className="mb-3 text-sm font-semibold">Add New Technology</p>
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_120px_auto]">
              <div className="space-y-1">
                <Label className="text-xs">Name</Label>
                <Input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. React" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Category</Label>
                <Input value={category} onChange={e=>setCategory(e.target.value)} placeholder="e.g. Frontend" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Score (1–100)</Label>
                <Input type="number" min={1} max={100} value={score} onChange={e=>setScore(Number(e.target.value))} />
              </div>
              <div className="flex items-end">
                <Button onClick={add}><Plus className="mr-1.5 h-4 w-4"/>Add</Button>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3">
            <Input
              placeholder="Search technologies…"
              value={search}
              onChange={e=>setSearch(e.target.value)}
              className="max-w-xs"
            />
            <div className="flex flex-wrap gap-1.5">
              {categories.map(c=>(
                <button key={c}
                  onClick={()=>setFilterCat(c)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors border ${
                    filterCat===c
                      ?"bg-primary text-primary-foreground border-primary"
                      :"border-border hover:bg-muted"
                  }`}>{c}</button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-hidden rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Technology</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Market Score</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((t, i) => (
                  <TableRow key={t.techId}>
                    <TableCell className="text-muted-foreground text-xs">{i+1}</TableCell>
                    <TableCell className="font-medium">
                      {editingId === t.techId
                        ? <Input value={editState.name} autoFocus className="h-8 w-40"
                            onChange={e=>setEditState(p=>({...p,name:e.target.value}))}/>
                        : t.name
                      }
                    </TableCell>
                    <TableCell>
                      {editingId === t.techId
                        ? <Input value={editState.category} className="h-8 w-32"
                            onChange={e=>setEditState(p=>({...p,category:e.target.value}))}/>
                        : <span className="rounded-full border border-border px-2 py-0.5 text-xs">{t.category}</span>
                      }
                    </TableCell>
                    <TableCell>
                      {editingId === t.techId
                        ? <div className="flex items-center gap-2">
                            <Input type="number" min={1} max={100} value={editState.score} className="h-8 w-20"
                              onChange={e=>setEditState(p=>({...p,score:Number(e.target.value)}))}/>
                            <Button variant="ghost" size="sm" className="text-green-600 h-8 w-8 p-0"
                              onClick={()=>saveEdit(t.techId)}><Check className="h-4 w-4"/></Button>
                            <Button variant="ghost" size="sm" className="text-destructive h-8 w-8 p-0"
                              onClick={()=>setEditingId(null)}><X className="h-4 w-4"/></Button>
                          </div>
                        : <div className="flex items-center gap-2">
                            <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${scoreBg(t.scoreWeight)}`}>
                              {t.scoreWeight}
                            </span>
                            <div className="h-1.5 w-24 rounded-full bg-muted overflow-hidden">
                              <div className="h-full rounded-full bg-primary transition-all"
                                style={{width:`${t.scoreWeight}%`}}/>
                            </div>
                          </div>
                      }
                    </TableCell>
                    <TableCell className="text-right">
                      {editingId !== t.techId && (
                        <>
                          <Button variant="ghost" size="sm" className="mr-1" onClick={()=>startEdit(t)}>
                            <Pencil className="h-4 w-4"/>
                          </Button>
                          <Button variant="ghost" size="sm" className="text-destructive"
                            onClick={()=>setDeletePending(t.techId)}>
                            <Trash2 className="h-4 w-4"/>
                          </Button>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                      {techs.length === 0
                        ? 'No technologies yet. Click "Load 60 Default Technologies" above or add manually.'
                        : "No results for your search."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <p className="text-xs text-muted-foreground">
            Showing {filtered.length} of {techs.length} technologies.
          </p>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!deletePending}
        onOpenChange={v => !v && setDeletePending(null)}
        title="Remove Technology?"
        description="Cannot be undone. Cannot delete if used in any project."
        confirmLabel="Remove"
        destructive
        onConfirm={doDelete}
      />
    </div>
  );
}
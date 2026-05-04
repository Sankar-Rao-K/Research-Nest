import { useState } from "react";
import { Plus, Trash2, Pencil, Check, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { mockTechnologies } from "@/services/mockData";
import { useToast } from "@/hooks/use-toast";

interface Tech {
  id: string;
  name: string;
  category: string;
  score: number;
}

export default function TechnologyManagement() {
  const { toast } = useToast();
  const [techs, setTechs] = useState<Tech[]>(mockTechnologies);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [score, setScore] = useState<number>(5);
  const [pending, setPending] = useState<string | null>(null);

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editScore, setEditScore] = useState<number>(0);

  const add = () => {
    if (!name.trim() || !category.trim()) {
      toast({ title: "Fill in name and category", variant: "destructive" });
      return;
    }
    if (score < 1 || score > 10) {
      toast({ title: "Score must be between 1 and 10", variant: "destructive" });
      return;
    }
    setTechs((prev) => [
      ...prev,
      { id: `t${Date.now()}`, name: name.trim(), category: category.trim(), score },
    ]);
    setName(""); setCategory(""); setScore(5);
    toast({ title: "Technology added", description: `${name} added with score ${score}` });
  };

  // Admin can edit score weight (1-10) as per SRS FR-TSCORE-02
  const startEdit = (t: Tech) => {
    setEditingId(t.id);
    setEditScore(t.score);
  };

  const saveEdit = (id: string) => {
    if (editScore < 1 || editScore > 10) {
      toast({ title: "Score must be between 1 and 10", variant: "destructive" });
      return;
    }
    setTechs((prev) => prev.map((t) => (t.id === id ? { ...t, score: editScore } : t)));
    setEditingId(null);
    toast({ title: "Score updated" });
  };

  const cancelEdit = () => setEditingId(null);

  const remove = () => {
    if (!pending) return;
    setTechs((p) => p.filter((t) => t.id !== pending));
    toast({ title: "Technology removed" });
    setPending(null);
  };

  // University tech score = sum of all tech weights across projects
  const totalScore = techs.reduce((acc, t) => acc + t.score, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Technology Management"
        description="Manage the technology catalog and assign score weights (1–10) for university technology scoring."
      />

      {/* University Score Summary */}
      <div className="flex items-center gap-4 rounded-lg border border-border bg-primary-soft/40 p-4">
        <div className="rounded-lg bg-primary p-3 text-primary-foreground">
          <span className="text-xl font-bold">{totalScore}</span>
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">University Technology Score</p>
          <p className="text-xs text-muted-foreground">
            Sum of all score weights · {techs.length} technologies in catalog
          </p>
        </div>
      </div>

      {/* Add Technology Form */}
      <Card>
        <CardContent className="space-y-4 p-5">
          <p className="text-sm font-medium">Add New Technology</p>
          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_120px_auto]">
            <div>
              <Label className="mb-1 block text-xs">Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Kubernetes" />
            </div>
            <div>
              <Label className="mb-1 block text-xs">Category</Label>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. DevOps" />
            </div>
            <div>
              {/* Score weight (1-10) as per SRS FR-TSCORE-02 */}
              <Label className="mb-1 block text-xs">Score Weight (1–10)</Label>
              <Input
                type="number"
                min={1}
                max={10}
                value={score}
                onChange={(e) => setScore(Number(e.target.value))}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={add}>
                <Plus className="mr-1.5 h-4 w-4" />Add
              </Button>
            </div>
          </div>

          {/* Technology Table */}
          <div className="overflow-hidden rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Technology</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Score Weight (1–10)</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {techs.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">{t.name}</TableCell>
                    <TableCell className="text-muted-foreground">{t.category}</TableCell>
                    <TableCell>
                      {editingId === t.id ? (
                        // Inline score editor
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min={1}
                            max={10}
                            value={editScore}
                            onChange={(e) => setEditScore(Number(e.target.value))}
                            className="h-8 w-20"
                            autoFocus
                          />
                          <Button variant="ghost" size="sm" className="text-success h-8 w-8 p-0" onClick={() => saveEdit(t.id)}>
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-destructive h-8 w-8 p-0" onClick={cancelEdit}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded bg-primary-soft px-2.5 py-1 text-sm font-semibold text-primary">
                          {t.score}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {editingId !== t.id && (
                        <Button variant="ghost" size="sm" className="mr-1" onClick={() => startEdit(t)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setPending(t.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!pending}
        onOpenChange={(v) => !v && setPending(null)}
        title="Remove technology?"
        destructive
        confirmLabel="Remove"
        onConfirm={remove}
      />
    </div>
  );
}

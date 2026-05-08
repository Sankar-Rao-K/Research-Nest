import { useEffect, useState } from "react";
import { UserX, UserCheck, Search, UserPlus, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { api } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

export default function UserManagement() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [users, setUsers] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [togglePending, setTogglePending] = useState<{ id: number; action: "deactivate" | "reactivate" } | null>(null);
  const [deletePending, setDeletePending] = useState<number | null>(null);

  const load = () =>
    api.get("/users").then(r => setUsers(r.data))
      .catch(() => toast({ title: "Failed to load users", variant: "destructive" }));

  useEffect(() => { load(); }, []);

  const students = users.filter(u => u.role === "STUDENT" &&
    `${u.fullName ?? ""} ${u.email} ${u.enrollmentNo ?? ""}`.toLowerCase().includes(q.toLowerCase()));

  const staff = users.filter(u => u.role === "STAFF" &&
    `${u.fullName ?? ""} ${u.email} ${u.department ?? ""}`.toLowerCase().includes(q.toLowerCase()));

  const handleToggle = async () => {
    if (!togglePending) return;
    try {
      if (togglePending.action === "deactivate") {
        await api.delete(`/users/${togglePending.id}`);
        toast({ title: "User deactivated" });
      } else {
        await api.put(`/users/${togglePending.id}/reactivate`);
        toast({ title: "User reactivated" });
      }
      load();
    } catch { toast({ title: "Action failed", variant: "destructive" }); }
    setTogglePending(null);
  };

  const handleDelete = async () => {
    if (!deletePending) return;
    try {
      await api.delete(`/users/${deletePending}`);
      toast({ title: "User removed permanently" });
      load();
    } catch { toast({ title: "Remove failed", variant: "destructive" }); }
    setDeletePending(null);
  };

  const StatusPill = ({ active }: { active: boolean }) => (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
      {active ? "Active" : "Inactive"}
    </span>
  );

  const ActionButtons = ({ u }: { u: any }) => (
    <div className="flex justify-end gap-1">
      {u.isActive
        ? <Button variant="ghost" size="sm" className="text-destructive"
            onClick={() => setTogglePending({ id: u.userId, action: "deactivate" })}>
            <UserX className="mr-1 h-4 w-4" />Deactivate
          </Button>
        : <Button variant="ghost" size="sm" className="text-green-600"
            onClick={() => setTogglePending({ id: u.userId, action: "reactivate" })}>
            <UserCheck className="mr-1 h-4 w-4" />Reactivate
          </Button>
      }
      <Button variant="ghost" size="sm" className="text-destructive"
        onClick={() => setDeletePending(u.userId)}>
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader title="User Management" description="Manage students and staff separately." />
      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search name, email, enrollment…" value={q}
              onChange={e => setQ(e.target.value)} className="pl-9" />
          </div>

          <Tabs defaultValue="students">
            <TabsList>
              <TabsTrigger value="students">Student Panel ({students.length})</TabsTrigger>
              <TabsTrigger value="staff">Staff Panel ({staff.length})</TabsTrigger>
            </TabsList>

            {/* ── STUDENTS ── */}
            <TabsContent value="students" className="mt-3 space-y-3">
              <Button size="sm" onClick={() => navigate("/admin/staff/register?mode=student")}>
                <UserPlus className="mr-1.5 h-4 w-4" />Add Student
              </Button>
              <div className="overflow-hidden rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Enrollment No</TableHead>
                      <TableHead>Dept</TableHead>
                      <TableHead>Year</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map(u => (
                      <TableRow key={u.userId}>
                        <TableCell className="font-medium">{u.fullName ?? "—"}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{u.email}</TableCell>
                        <TableCell>{u.enrollmentNo ?? "—"}</TableCell>
                        <TableCell>{u.department ?? "—"}</TableCell>
                        <TableCell>{u.yearOfStudy ?? "—"}</TableCell>
                        <TableCell><StatusPill active={u.isActive} /></TableCell>
                        <TableCell><ActionButtons u={u} /></TableCell>
                      </TableRow>
                    ))}
                    {students.length === 0 && (
                      <TableRow><TableCell colSpan={7} className="py-8 text-center text-sm text-muted-foreground">No students found.</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            {/* ── STAFF ── */}
            <TabsContent value="staff" className="mt-3 space-y-3">
              <Button size="sm" onClick={() => navigate("/admin/staff/register")}>
                <UserPlus className="mr-1.5 h-4 w-4" />Add Staff
              </Button>
              <div className="overflow-hidden rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Designation</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {staff.map(u => (
                      <TableRow key={u.userId}>
                        <TableCell className="font-medium">{u.fullName ?? "—"}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{u.email}</TableCell>
                        <TableCell>{u.department ?? "—"}</TableCell>
                        <TableCell>{u.designation ?? "—"}</TableCell>
                        <TableCell><StatusPill active={u.isActive} /></TableCell>
                        <TableCell><ActionButtons u={u} /></TableCell>
                      </TableRow>
                    ))}
                    {staff.length === 0 && (
                      <TableRow><TableCell colSpan={6} className="py-8 text-center text-sm text-muted-foreground">No staff found.</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!togglePending}
        onOpenChange={v => !v && setTogglePending(null)}
        title={togglePending?.action === "deactivate" ? "Deactivate user?" : "Reactivate user?"}
        description={togglePending?.action === "deactivate" ? "User will lose access immediately." : "User will regain access."}
        confirmLabel={togglePending?.action === "deactivate" ? "Deactivate" : "Reactivate"}
        destructive={togglePending?.action === "deactivate"}
        onConfirm={handleToggle}
      />
      <ConfirmDialog
        open={!!deletePending}
        onOpenChange={v => !v && setDeletePending(null)}
        title="Permanently Remove User?"
        description="This cannot be undone. All associated data will remain but the account is deleted."
        confirmLabel="Remove"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  );
}
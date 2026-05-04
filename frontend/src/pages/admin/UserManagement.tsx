import { useEffect, useState } from "react";
import { KeyRound, UserX, UserCheck, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { api } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

export default function UserManagement() {
  const { toast } = useToast();
  const [users, setUsers] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("ALL");
  const [pending, setPending] = useState<{ id: number; action: "deactivate" | "reactivate" } | null>(null);

  const load = () =>
    api.get("/users").then(r => setUsers(r.data))
      .catch(() => toast({ title: "Failed to load users", variant: "destructive" }));

  useEffect(() => { load(); }, []);

  const filtered = users.filter(u => {
    const matchQ = `${u.fullName ?? ""} ${u.email}`.toLowerCase().includes(q.toLowerCase());
    const matchRole = role === "ALL" || u.role === role;
    return matchQ && matchRole;
  });

  const handleConfirm = async () => {
    if (!pending) return;
    try {
      if (pending.action === "deactivate") {
        await api.delete(`/users/${pending.id}`);
        toast({ title: "User deactivated" });
      } else {
        await api.put(`/users/${pending.id}/reactivate`);
        toast({ title: "User reactivated" });
      }
      load();
    } catch {
      toast({ title: "Action failed", variant: "destructive" });
    }
    setPending(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="User Management" description="View and manage all platform users." />
      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search by name or email" value={q} onChange={e => setQ(e.target.value)} className="pl-9" />
            </div>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className="sm:w-44"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All roles</SelectItem>
                <SelectItem value="ADMIN">Admin</SelectItem>
                <SelectItem value="STAFF">Staff</SelectItem>
                <SelectItem value="STUDENT">Student</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="overflow-hidden rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(u => (
                  <TableRow key={u.userId}>
                    <TableCell className="font-medium">{u.fullName ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell><span className="rounded-full bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary">{u.role}</span></TableCell>
                    <TableCell>{u.department ?? "—"}</TableCell>
                    <TableCell>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${u.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                        {u.isActive ? "Active" : "Inactive"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {u.isActive
                        ? <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setPending({ id: u.userId, action: "deactivate" })}><UserX className="mr-1.5 h-4 w-4" />Deactivate</Button>
                        : <Button variant="ghost" size="sm" className="text-green-600" onClick={() => setPending({ id: u.userId, action: "reactivate" })}><UserCheck className="mr-1.5 h-4 w-4" />Reactivate</Button>
                      }
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow><TableCell colSpan={6} className="py-8 text-center text-sm text-muted-foreground">No users found.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <ConfirmDialog
        open={!!pending}
        onOpenChange={v => !v && setPending(null)}
        title={pending?.action === "deactivate" ? "Deactivate user?" : "Reactivate user?"}
        description={pending?.action === "deactivate" ? "User will lose access immediately." : "User will regain access."}
        confirmLabel={pending?.action === "deactivate" ? "Deactivate" : "Reactivate"}
        destructive={pending?.action === "deactivate"}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
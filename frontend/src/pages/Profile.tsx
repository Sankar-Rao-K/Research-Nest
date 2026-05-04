import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { PageHeader } from "@/components/common/PageHeader";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/services/api";
import { ROLES } from "@/constants";

interface FormValues {
  fullName: string;
  phone: string;
}

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  const form = useForm<FormValues>({ defaultValues: { fullName: "", phone: "" } });

  useEffect(() => {
    api.get("/users/me").then(r => {
      setProfile(r.data);
      form.reset({ fullName: r.data.fullName ?? "", phone: r.data.phone ?? "" });
    }).catch(() => {});
  }, []);

  if (!user || !profile) return null;

  const isStudent = user.role === ROLES.STUDENT;

  const onSubmit = async (v: FormValues) => {
    setSaving(true);
    try {
      await api.put("/users/me", v);
      toast({ title: "Profile updated" });
    } catch {
      toast({ title: "Failed to update", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Profile" description="Manage your personal information." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardContent className="flex flex-col items-center p-6">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                {(profile.fullName ?? profile.email ?? "U").split(" ").map((n: string) => n[0]).slice(0, 2).join("")}
              </AvatarFallback>
            </Avatar>
            <h3 className="mt-4 text-lg font-semibold">{profile.fullName ?? "—"}</h3>
            <p className="text-sm text-muted-foreground">{profile.email}</p>
            <span className="mt-3 rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary">{profile.role}</span>
            {profile.department && <p className="mt-1 text-xs text-muted-foreground">{profile.department}</p>}
            {isStudent && profile.enrollmentNo && <p className="mt-1 font-mono text-xs text-muted-foreground">{profile.enrollmentNo}</p>}
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Personal Details</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Full Name</Label>
                <Input {...form.register("fullName")} />
              </div>
              <div className="space-y-1.5">
                <Label>Email (read-only)</Label>
                <Input disabled value={profile.email} />
              </div>
              <div className="space-y-1.5">
                <Label>Phone</Label>
                <Input {...form.register("phone")} placeholder="Your phone number" />
              </div>
              {isStudent && (
                <>
                  <div className="space-y-1.5">
                    <Label>Enrollment No (read-only)</Label>
                    <Input disabled value={profile.enrollmentNo ?? "—"} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Department (read-only)</Label>
                    <Input disabled value={profile.department ?? "—"} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Year of Study (read-only)</Label>
                    <Input disabled value={profile.yearOfStudy ?? "—"} />
                  </div>
                </>
              )}
              {!isStudent && (
                <>
                  <div className="space-y-1.5">
                    <Label>Department (read-only)</Label>
                    <Input disabled value={profile.department ?? "—"} />
                  </div>
                  {profile.designation && (
                    <div className="space-y-1.5">
                      <Label>Designation (read-only)</Label>
                      <Input disabled value={profile.designation} />
                    </div>
                  )}
                </>
              )}
              <div className="sm:col-span-2">
                <Button type="submit" disabled={saving}>
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
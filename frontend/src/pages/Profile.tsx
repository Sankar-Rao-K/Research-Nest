import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, KeyRound } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/services/api";

const pwSchema = z.object({
  currentPassword: z.string().min(1, "Required"),
  newPassword: z.string().min(6, "Min 6 characters"),
  confirmPassword: z.string().min(6),
}).refine(d => d.newPassword === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});
type PwForm = z.infer<typeof pwSchema>;

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [confirmPwChange, setConfirmPwChange] = useState(false);
  const [pendingPw, setPendingPw] = useState<PwForm | null>(null);
  const [pwSaving, setPwSaving] = useState(false);

  const pwForm = useForm<PwForm>({
    resolver: zodResolver(pwSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  useEffect(() => {
    api.get("/users/me").then(r => setProfile(r.data)).catch(() => {});
  }, []);

  if (!user || !profile) return null;

  const onPwSubmit = (v: PwForm) => {
    setPendingPw(v);
    setConfirmPwChange(true);
  };

  const doPasswordChange = async () => {
    if (!pendingPw) return;
    setPwSaving(true);
    try {
      await api.put("/auth/change-password", {
        currentPassword: pendingPw.currentPassword,
        newPassword: pendingPw.newPassword,
      });
      toast({ title: "Password changed successfully" });
      pwForm.reset();
    } catch (e: any) {
      toast({ title: "Failed", description: e?.response?.data?.message ?? "Error changing password", variant: "destructive" });
    } finally {
      setPwSaving(false);
      setConfirmPwChange(false);
      setPendingPw(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Profile" description="View your profile and change your password." />
      <div className="grid gap-6 lg:grid-cols-3">

        {/* Avatar card */}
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
            {profile.designation && <p className="text-xs text-muted-foreground">{profile.designation}</p>}
            {profile.enrollmentNo && <p className="mt-1 font-mono text-xs text-muted-foreground">{profile.enrollmentNo}</p>}
          </CardContent>
        </Card>

        {/* Info + Password change */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader><CardTitle>Personal Information (Read-Only)</CardTitle></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Full Name</Label>
                <Input disabled value={profile.fullName ?? "—"} />
              </div>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input disabled value={profile.email} />
              </div>
              {profile.department && (
                <div className="space-y-1.5">
                  <Label>Department</Label>
                  <Input disabled value={profile.department} />
                </div>
              )}
              {profile.enrollmentNo && (
                <div className="space-y-1.5">
                  <Label>Enrollment / Pin No</Label>
                  <Input disabled value={profile.enrollmentNo} />
                </div>
              )}
              {profile.yearOfStudy && (
                <div className="space-y-1.5">
                  <Label>Year of Study</Label>
                  <Input disabled value={profile.yearOfStudy} />
                </div>
              )}
              {profile.phone && (
                <div className="space-y-1.5">
                  <Label>Phone</Label>
                  <Input disabled value={profile.phone} />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="h-5 w-5" />Change Password
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={pwForm.handleSubmit(onPwSubmit)} className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Current Password</Label>
                  <Input type="password" {...pwForm.register("currentPassword")} />
                  {pwForm.formState.errors.currentPassword && (
                    <p className="text-xs text-destructive">{pwForm.formState.errors.currentPassword.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label>New Password</Label>
                  <Input type="password" {...pwForm.register("newPassword")} placeholder="Min 6 characters" />
                  {pwForm.formState.errors.newPassword && (
                    <p className="text-xs text-destructive">{pwForm.formState.errors.newPassword.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label>Confirm New Password</Label>
                  <Input type="password" {...pwForm.register("confirmPassword")} />
                  {pwForm.formState.errors.confirmPassword && (
                    <p className="text-xs text-destructive">{pwForm.formState.errors.confirmPassword.message}</p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" disabled={pwSaving}>
                    {pwSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Change Password
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirmPwChange}
        onOpenChange={v => !v && setConfirmPwChange(false)}
        title="Confirm Password Change"
        description="Are you sure you want to change your password? You will need to use the new password on your next login."
        confirmLabel="Yes, Change Password"
        destructive={false}
        onConfirm={doPasswordChange}
      />
    </div>
  );
}
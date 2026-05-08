import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/services/api";

const schema = z.object({
  fullName:    z.string().min(2),
  email:       z.string().email(),
  password:    z.string().min(6, "Min 6 characters"),
  department:  z.string().min(2),
  designation: z.string().min(2),
});
type FormValues = z.infer<typeof schema>;

export default function StaffRegistration() {
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: "", email: "", password: "", department: "", designation: "" },
  });

  const onSubmit = async (v: FormValues) => {
    setSubmitting(true);
    try {
      await api.post("/users/staff", v);
      toast({ title: "Staff account created", description: `${v.fullName} has been registered.` });
      form.reset();
    } catch (e: any) {
      toast({ title: "Failed", description: e?.response?.data?.message ?? "Error creating staff", variant: "destructive" });
    } finally { setSubmitting(false); }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Register Staff" description="Create a new faculty account. To change your own password, go to Profile." />
      <Card className="max-w-2xl">
        <CardHeader><CardTitle>New Staff Account</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Full Name</Label>
              <Input {...form.register("fullName")} placeholder="Dr. Jane Doe" />
              {form.formState.errors.fullName && <p className="text-xs text-destructive">{form.formState.errors.fullName.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" {...form.register("email")} placeholder="jane@gpa.edu.in" />
              {form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Password</Label>
              <Input type="password" {...form.register("password")} placeholder="Min 6 characters" />
              {form.formState.errors.password && <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Department</Label>
              <Input {...form.register("department")} placeholder="Computer Science" />
              {form.formState.errors.department && <p className="text-xs text-destructive">{form.formState.errors.department.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Designation</Label>
              <Input {...form.register("designation")} placeholder="Associate Professor" />
              {form.formState.errors.designation && <p className="text-xs text-destructive">{form.formState.errors.designation.message}</p>}
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Account
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
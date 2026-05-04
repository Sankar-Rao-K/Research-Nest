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
  fullName: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(6),
  enrollmentNo: z.string().min(3).max(20),
  department: z.string().min(2),
  yearOfStudy: z.coerce.number().min(1).max(5),
  phone: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function StudentRegistration() {
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: "", email: "", password: "", enrollmentNo: "", department: "", yearOfStudy: 1 },
  });

  const onSubmit = async (v: FormValues) => {
    setSubmitting(true);
    try {
      await api.post("/users/students", v);
      toast({ title: "Student registered", description: `${v.fullName} (${v.enrollmentNo}) added.` });
      form.reset();
    } catch (e: any) {
      toast({ title: "Failed", description: e?.response?.data?.message ?? "Error registering student", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Register Student" description="Onboard a new student to the platform." />
      <Card className="max-w-2xl">
        <CardHeader><CardTitle>Student Details</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Full Name</Label>
              <Input {...form.register("fullName")} />
              {form.formState.errors.fullName && <p className="text-xs text-destructive">{form.formState.errors.fullName.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" {...form.register("email")} />
              {form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Password</Label>
              <Input type="password" {...form.register("password")} placeholder="Min 6 characters" />
            </div>
            <div className="space-y-1.5">
              <Label>Enrollment No</Label>
              <Input {...form.register("enrollmentNo")} placeholder="CS22B045" />
            </div>
            <div className="space-y-1.5">
              <Label>Year of Study</Label>
              <Input type="number" min={1} max={5} {...form.register("yearOfStudy")} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Department</Label>
              <Input {...form.register("department")} placeholder="Computer Science" />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Register
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { homeByRole } from "@/layouts/navConfig";
import { demoCredentials } from "@/services/mockData";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(3, "Password too short"),
});
type FormValues = z.infer<typeof schema>;

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  if (user) return <Navigate to={homeByRole[user.role]} replace />;

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    try {
      const u = await login(values.email, values.password);
      toast({ title: "Welcome back!", description: `Signed in as ${u.role}.` });
      navigate(homeByRole[u.role], { replace: true });
    } catch (e: any) {
      toast({
        title: "Login failed",
        description:
          e?.response?.data?.message ??
          e?.message ??
          "Invalid credentials. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email: string, password: string) => {
    form.setValue("email", email);
    form.setValue("password", password);
  };

  return (
    <div className="grid min-h-screen w-full lg:grid-cols-2">
      {/* ── Left hero panel ── */}
      <div className="relative hidden flex-col justify-between bg-gradient-hero p-12 text-primary-foreground lg:flex">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-white shadow-md">
            <img src="/logo.jpeg" alt="Research Nest" className="h-11 w-11 object-contain" />
          </div>
          <span className="text-xl font-bold tracking-tight">Research Nest</span>
        </div>

        {/* Hero copy */}
        <div className="space-y-5">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight">
            Where academic ideas turn into measurable research.
          </h1>
          <p className="max-w-md text-base text-primary-foreground/80">
            A unified workspace for students, faculty and administrators to manage
            projects, evaluate work, and certify achievement — end to end.
          </p>
          <ul className="space-y-2 text-sm text-primary-foreground/80">
            <li>• Role-based dashboards for Admin, Staff and Students</li>
            <li>• Project lifecycle from Proposed → Archived</li>
            <li>• Technology scoring &amp; certification workflow</li>
          </ul>
        </div>

        <p className="text-xs text-primary-foreground/60">
          © {new Date().getFullYear()} Research Nest · Academic Collaboration &amp; Evaluation
        </p>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-primary shadow">
              <img src="/logo.jpeg" alt="Research Nest" className="h-9 w-9 object-contain" />
            </div>
            <span className="text-base font-semibold">Research Nest</span>
          </div>

          <h2 className="text-2xl font-semibold tracking-tight">Sign in</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Use your institutional credentials to continue.
          </p>

          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-8 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@researchnest.com"
                {...form.register("email")}
              />
              {form.formState.errors.email && (
                <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                {...form.register("password")}
              />
              {form.formState.errors.password && (
                <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Sign in
            </Button>
          </form>

          {/* Demo accounts */}
          <Card className="mt-8 border-dashed bg-muted/30">
            <CardContent className="space-y-2 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Demo accounts
              </p>
              <div className="grid gap-1.5">
                {demoCredentials.map((d) => (
                  <button
                    key={d.email}
                    type="button"
                    onClick={() => fillDemo(d.email, d.password)}
                    className="flex items-center justify-between rounded-md border border-border bg-card px-3 py-2 text-left text-xs transition-colors hover:border-primary hover:bg-primary-soft"
                  >
                    <span className="font-medium">{d.role}</span>
                    <span className="text-muted-foreground">{d.email}</span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

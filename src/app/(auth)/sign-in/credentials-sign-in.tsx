"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { ArrowLeft, Loader2, Sparkles, UserCheck } from "lucide-react";
import { Logo } from "~/components/ui/logo";

interface CredentialsSignInProps {
  demoMode?: boolean;
}

function SignInForm({ demoMode = true }: CredentialsSignInProps) {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState<"reviewer" | "lead" | null>(null);

  useEffect(() => {
    const errorParam = searchParams.get("error");
    if (errorParam === "invalid_invite") {
      setError("The invite link is invalid or has expired. Please contact an administrator for a new invite.");
    } else if (errorParam === "deactivated") {
      setError("Your account has been deactivated. Please contact an administrator if you believe this is a mistake.");
    }
  }, [searchParams]);

  async function doSignIn(targetEmail: string, targetPassword: string) {
    setError("");
    const result = await signIn("credentials", {
      email: targetEmail,
      password: targetPassword,
      redirect: false,
    });

    if (result?.error) {
      setError("Invalid email or password");
    } else {
      const rawCallback = searchParams.get("callbackUrl");
      const safeTarget =
        rawCallback && rawCallback.startsWith("/") && !rawCallback.startsWith("//")
          ? rawCallback
          : "/";
      window.location.assign(safeTarget);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    try {
      await doSignIn(email, password);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDemoSignIn(role: "reviewer" | "lead") {
    setDemoLoadingRole(role);
    try {
      const demoEmail =
        role === "lead" ? "jeff@critboard.demo" : "reviewer@critboard.demo";
      await doSignIn(demoEmail, "CritBoardDemo2026!");
    } catch {
      setError("Demo sign-in failed. Verify DATABASE_URL is connected.");
    } finally {
      setDemoLoadingRole(null);
    }
  }

  const busy = isLoading || demoLoadingRole !== null;

  return (
    <Card className="w-full max-w-md border-border/50 shadow-2xl">
      <CardHeader className="space-y-1 pt-10 text-center">
        <Logo className="mx-auto mb-3" width={44} height={44} />
        <CardTitle className="text-2xl font-bold tracking-tight">
          CritBoard
        </CardTitle>
        <CardDescription>
          Design &amp; build review board for student and freelance teams
        </CardDescription>
      </CardHeader>

      {demoMode && (
        <div className="px-8 pb-2">
          <div className="rounded-lg border border-border/70 bg-muted/40 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span className="flex items-center gap-1.5 text-foreground">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Instant Live Demo (no signup)
              </span>
              <span>Resets nightly</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="default"
                size="sm"
                className="w-full gap-1.5"
                disabled={busy}
                onClick={() => handleDemoSignIn("reviewer")}
              >
                {demoLoadingRole === "reviewer" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <UserCheck className="h-3.5 w-3.5" />
                )}
                Reviewer
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full gap-1.5"
                disabled={busy}
                onClick={() => handleDemoSignIn("lead")}
              >
                {demoLoadingRole === "lead" && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                Team Lead
              </Button>
            </div>
          </div>
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">
                or sign in with email
              </span>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4 px-8">
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@team.dev"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              disabled={busy}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              disabled={busy}
            />
          </div>
        </CardContent>
        <CardFooter className="flex-col gap-3 px-8 pb-8">
          <Button type="submit" variant={demoMode ? "secondary" : "default"} className="w-full" disabled={busy}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Sign in
          </Button>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Browse workspace in read-only mode
          </Link>
          <p className="text-center text-[11px] text-muted-foreground">
            CritBoard &middot; Team &amp; Client Review Hub
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

export function CredentialsSignIn({ demoMode = true }: CredentialsSignInProps) {
  return (
    <Suspense fallback={
      <Card className="w-full max-w-md border-border/50 shadow-2xl">
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    }>
      <SignInForm demoMode={demoMode} />
    </Suspense>
  );
}

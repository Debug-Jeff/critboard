"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signIn, signOut } from "next-auth/react";
import { Button } from "~/components/ui/button";
import { Eye, Loader2, LogIn, LogOut, Sparkles, UserCheck } from "lucide-react";

interface DemoWorkspaceBarProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: "MEMBER" | "ADMIN" | "OWNER";
  } | null;
  demoMode: boolean;
}

export function DemoWorkspaceBar({ user, demoMode }: DemoWorkspaceBarProps) {
  const pathname = usePathname();
  const [loadingRole, setLoadingRole] = useState<"reviewer" | "lead" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleDemoSignIn(role: "reviewer" | "lead") {
    setError(null);
    setLoadingRole(role);
    try {
      const email =
        role === "lead" ? "jeff@critboard.demo" : "reviewer@critboard.demo";
      const result = await signIn("credentials", {
        email,
        password: "CritBoardDemo2026!",
        redirect: false,
      });

      if (result?.error) {
        setError("Demo sign-in failed. Please try again.");
        setLoadingRole(null);
        return;
      }

      window.location.assign(pathname || "/");
    } catch {
      setError("Demo sign-in failed. Please try again.");
      setLoadingRole(null);
    }
  }

  if (user) {
    if (!demoMode) return null;
    return (
      <div className="border-b border-border/60 bg-muted/40 px-4 py-1.5 text-xs text-muted-foreground">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2">
          <span>
            <span className="font-medium text-foreground">CritBoard Live Demo</span>{" "}
            &middot; Signed in as{" "}
            <span className="font-medium text-foreground">{user.name}</span>
          </span>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <LogOut className="h-3 w-3" />
            Switch to guest view
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="border-b border-border/70 bg-muted/50 px-4 py-2 text-xs">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-400">
              <Eye className="h-3 w-3" />
              Read-only preview
            </span>
            <span className="hidden sm:inline">
              Browse builds &amp; discussions &middot; Sign in to comment or edit
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {demoMode && (
              <>
                <Button
                  type="button"
                  size="sm"
                  className="h-7 gap-1.5 rounded-full px-3 text-xs"
                  disabled={loadingRole !== null}
                  onClick={() => handleDemoSignIn("reviewer")}
                >
                  {loadingRole === "reviewer" ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <UserCheck className="h-3 w-3" />
                  )}
                  Try as Reviewer
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="hidden h-7 gap-1.5 rounded-full px-3 text-xs sm:inline-flex"
                  disabled={loadingRole !== null}
                  onClick={() => handleDemoSignIn("lead")}
                >
                  {loadingRole === "lead" && (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  )}
                  Team Lead
                </Button>
              </>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1 rounded-full px-2.5 text-xs"
              asChild
            >
              <Link href="/sign-in">
                <LogIn className="h-3 w-3" />
                Sign in
              </Link>
            </Button>
          </div>
        </div>
        {error && (
          <p className="mx-auto mt-1 max-w-3xl text-xs text-destructive">
            {error}
          </p>
        )}
      </div>

      {pathname === "/" && (
        <div className="mx-auto max-w-3xl px-4 pt-5 sm:px-6">
          <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  <span>CritBoard &middot; Team &amp; Client Review Hub</span>
                </div>
                <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                  Async design &amp; build critiques, without losing threads in chat.
                </h2>
                <p className="max-w-xl text-sm text-muted-foreground">
                  Explore live build posts, review status workflows, and threaded feedback below.
                  Editing, posting, and reacting are locked until you sign in.
                </p>
              </div>
              {demoMode && (
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    className="gap-1.5 rounded-full"
                    disabled={loadingRole !== null}
                    onClick={() => handleDemoSignIn("reviewer")}
                  >
                    {loadingRole === "reviewer" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <UserCheck className="h-3.5 w-3.5" />
                    )}
                    Demo as Reviewer
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-1.5 rounded-full"
                    disabled={loadingRole !== null}
                    onClick={() => handleDemoSignIn("lead")}
                  >
                    {loadingRole === "lead" && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    Team Lead
                  </Button>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}

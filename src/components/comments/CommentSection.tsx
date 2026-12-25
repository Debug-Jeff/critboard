"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { api } from "~/lib/trpc/client";
import { CommentThread } from "./CommentThread";
import { CommentComposer } from "./CommentComposer";
import { Skeleton } from "~/components/ui/skeleton";
import { Button } from "~/components/ui/button";
import { Lock, Loader2, LogIn, UserCheck } from "lucide-react";

interface CommentSectionProps {
  postId: string;
}

export function CommentSection({ postId }: CommentSectionProps) {
  const { data: session } = useSession();
  const isAuthenticated = Boolean(session?.user);
  const [signingInDemo, setSigningInDemo] = useState(false);
  const { data: comments, isLoading } = api.comment.byPost.useQuery({ postId });

  async function handleQuickReviewerLogin() {
    setSigningInDemo(true);
    const res = await signIn("credentials", {
      email: "reviewer@critboard.demo",
      password: "CritBoardDemo2026!",
      redirect: false,
    });
    if (!res?.error) {
      window.location.assign(`/post/${postId}#comments`);
      return;
    }
    setSigningInDemo(false);
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-24" />
        <Skeleton className="h-32" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Comment composer or read-only guest prompt */}
      {isAuthenticated ? (
        <CommentComposer postId={postId} />
      ) : (
        <div className="flex flex-col gap-3 rounded-xl border border-border/70 bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-sm">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <div>
              <p className="font-medium text-foreground">
                Sign in to join this review thread
              </p>
              <p className="text-xs text-muted-foreground">
                You can read all comments and replies in preview mode. Sign in to post feedback or react.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              size="sm"
              className="gap-1.5 rounded-full"
              disabled={signingInDemo}
              onClick={handleQuickReviewerLogin}
            >
              {signingInDemo ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <UserCheck className="h-3.5 w-3.5" />
              )}
              Demo as Reviewer
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5 rounded-full" asChild>
              <Link href={`/sign-in?callbackUrl=${encodeURIComponent(`/post/${postId}`)}`}>
                <LogIn className="h-3.5 w-3.5" />
                Sign in
              </Link>
            </Button>
          </div>
        </div>
      )}

      {/* Comment threads */}
      <div className="space-y-6">
        {comments && comments.length > 0 ? (
          comments.map((comment) => (
            <CommentThread key={comment.id} comment={comment} postId={postId} />
          ))
        ) : (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No comments yet. Be the first to comment!
          </p>
        )}
      </div>
    </div>
  );
}

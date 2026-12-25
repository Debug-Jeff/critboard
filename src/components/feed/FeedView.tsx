"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { api } from "~/lib/trpc/client";
import { PostCard } from "./PostCard";
import { GridView } from "./GridView";
import { Tabs, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { LayoutGrid, List, Loader2 } from "lucide-react";
import { FeedSkeleton } from "./FeedSkeleton";
import { StickyPageHeader } from "~/components/layout/sticky-page-header";
import {
  REVIEW_STATUS_META,
  REVIEW_STATUS_ORDER,
  type ReviewStatusValue,
} from "~/lib/review-status";
import { cn } from "~/lib/utils";

type ViewMode = "feed" | "grid";

const VIEW_MODE_KEY = "critboard-view-mode";

export function FeedView() {
  const [viewMode, setViewMode] = useState<ViewMode>("feed");
  const [statusFilter, setStatusFilter] = useState<ReviewStatusValue | "ALL">("ALL");
  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem(VIEW_MODE_KEY);
    if (stored === "grid") {
      setViewMode("grid");
    }
  }, []);

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    localStorage.setItem(VIEW_MODE_KEY, mode);
  };

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = api.post.feed.useInfiniteQuery(
    {
      limit: 10,
      reviewStatus: statusFilter === "ALL" ? undefined : statusFilter,
    },
    {
      getNextPageParam: (lastPage) => lastPage.nextCursor,
    }
  );

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [target] = entries;
      if (target?.isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    [fetchNextPage, hasNextPage, isFetchingNextPage]
  );

  useEffect(() => {
    const element = loadMoreRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(handleObserver, {
      root: null,
      rootMargin: "100px",
      threshold: 0,
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [handleObserver]);

  const posts = data?.pages.flatMap((page) => page.posts) ?? [];

  return (
    <div className="space-y-5">
      <StickyPageHeader>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Reviews</h1>
            <Tabs value={viewMode} onValueChange={(v) => handleViewModeChange(v as ViewMode)}>
              <TabsList>
                <TabsTrigger value="feed" className="gap-2">
                  <List className="h-4 w-4" />
                  <span className="hidden sm:inline">Feed</span>
                </TabsTrigger>
                <TabsTrigger value="grid" className="gap-2">
                  <LayoutGrid className="h-4 w-4" />
                  <span className="hidden sm:inline">Grid</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by review status">
            <button
              type="button"
              onClick={() => setStatusFilter("ALL")}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                statusFilter === "ALL"
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              )}
            >
              All
            </button>
            {REVIEW_STATUS_ORDER.map((status) => {
              const meta = REVIEW_STATUS_META[status];
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    active
                      ? meta.badgeClass
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span className={cn("h-1.5 w-1.5 rounded-full", meta.dotClass)} />
                  {meta.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </StickyPageHeader>

      {isLoading ? (
        <FeedSkeleton />
      ) : posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <List className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mb-2 text-lg font-medium">
            {statusFilter === "ALL"
              ? "No review posts yet"
              : `No "${REVIEW_STATUS_META[statusFilter].label}" posts`}
          </h3>
          <p className="text-sm text-muted-foreground">
            {statusFilter === "ALL"
              ? "Share a build, screenshot, or prototype to start collecting feedback."
              : "Try switching status filters or update a post's review status."}
          </p>
        </div>
      ) : viewMode === "feed" ? (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="relative left-1/2 -mx-[50vw] w-screen px-3 sm:-mx-[calc(50vw-2rem)] sm:w-[calc(100vw-4rem)]">
          <GridView posts={posts} />
        </div>
      )}

      <div ref={loadMoreRef} className="flex justify-center py-4">
        {isFetchingNextPage && (
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        )}
      </div>
    </div>
  );
}

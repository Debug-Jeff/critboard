import { auth } from "~/server/auth";
import { db } from "~/server/db";
import { seedDemoWorkspace } from "~/lib/demo-seed";
import { MainNav } from "~/components/layout/main-nav";
import { DemoWorkspaceBar } from "~/components/layout/demo-workspace-bar";
import { TooltipProvider } from "~/components/ui/tooltip";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

  if (demoMode) {
    const userCount = await db.user.count();
    if (userCount === 0) {
      await seedDemoWorkspace();
    }
  }

  const session = await auth();
  const user = session?.user ?? null;

  return (
    <TooltipProvider>
      <div className="min-h-screen overflow-x-clip bg-background">
        <MainNav user={user} />
        <main className="sm:ml-16">
          <DemoWorkspaceBar user={user} demoMode={demoMode} />
          <div className="mx-auto max-w-3xl px-4 pt-4 pb-[calc(5rem+env(safe-area-inset-bottom,0px))] sm:px-6 sm:pb-6">
            {children}
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}

import { redirect } from "next/navigation";
import { getAuthMode, isSSO } from "~/lib/auth-provider";
import { seedDemoWorkspace } from "~/lib/demo-seed";
import { db } from "~/server/db";
import { CredentialsSignIn } from "./credentials-sign-in";
import { SSOSignIn } from "./sso-sign-in";

export const dynamic = "force-dynamic";

export default async function SignInPage() {
  const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

  if (!isSSO()) {
    const userCount = await db.user.count();
    if (userCount === 0) {
      if (demoMode) {
        await seedDemoWorkspace();
      } else {
        redirect("/sign-up");
      }
    }
  }

  const authMode = getAuthMode();

  if (authMode === "credentials") {
    return <CredentialsSignIn demoMode={demoMode} />;
  }

  return <SSOSignIn authMode={authMode} />;
}

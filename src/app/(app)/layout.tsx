import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { requireUser } from "@/lib/auth";

async function AuthenticatedApp({ children }: { children: React.ReactNode }) {
  const profile = await requireUser();

  return <AppShell profile={profile}>{children}</AppShell>;
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg" />}>
      <AuthenticatedApp>{children}</AuthenticatedApp>
    </Suspense>
  );
}

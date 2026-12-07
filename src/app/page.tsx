import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getProfile } from "@/lib/auth";

async function HomeRedirect() {
  const profile = await getProfile();

  if (!profile) {
    redirect("/login");
  }

  if (profile.role === "admin") {
    redirect("/dashboard");
  }

  redirect("/transactions");
  return null;
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg" />}>
      <HomeRedirect />
    </Suspense>
  );
}

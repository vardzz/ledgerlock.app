import { requireRole } from "@/lib/auth";

export default async function DashboardPage() {
  const profile = await requireRole("admin");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold leading-tight text-text">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted">
          Admin overview for {profile.full_name}.
        </p>
      </div>

      <section className="rounded-[10px] border border-border bg-surface p-6">
        <p className="text-sm text-muted">
          Totals, open flags, and recent activity feed will be implemented in Phase 5.
        </p>
      </section>
    </div>
  );
}

import { requireUser } from "@/lib/auth";

export default async function TransactionsPage() {
  const profile = await requireUser();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold leading-tight text-text">
            Transactions
          </h1>
          <p className="mt-1 text-sm text-muted">
            Signed in as {profile.full_name} ({profile.role}).
          </p>
        </div>
      </div>

      <section className="rounded-[10px] border border-border bg-surface p-6">
        <p className="text-sm text-muted">
          Transaction ledger and add/edit controls will be implemented in Phase 2.
        </p>
      </section>
    </div>
  );
}

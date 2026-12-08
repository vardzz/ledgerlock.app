import { Suspense } from "react";
import { ErrorState } from "@/components/error-state";
import { UsersView } from "@/components/users-view";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

function UsersSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <div className="h-9 w-36 animate-pulse rounded-[6px] bg-raised" />
      </div>
      <div className="space-y-2 rounded-[10px] border border-border bg-surface p-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="h-10 w-full animate-pulse rounded-[6px] bg-raised" />
        ))}
      </div>
    </div>
  );
}

async function UsersContent() {
  await requireRole("admin");

  const supabase = await createClient();
  const { data: profiles, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <ErrorState
        title="Could not load users"
        message="We couldn't fetch the user accounts list. Please try again."
      />
    );
  }

  return <UsersView profiles={profiles ?? []} />;
}

export default function UsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold leading-tight text-text">
          Users
        </h1>
        <p className="mt-1 text-sm text-muted">
          Create employee accounts and see who has access to LedgerLock.
        </p>
      </div>

      <Suspense fallback={<UsersSkeleton />}>
        <UsersContent />
      </Suspense>
    </div>
  );
}

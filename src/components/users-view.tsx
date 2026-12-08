"use client";

import { useState } from "react";
import { UserPlus, Users as UsersIcon } from "lucide-react";
import { CreateEmployeeModal } from "@/components/create-employee-modal";
import { formatManilaDateTime } from "@/lib/dates";
import type { Profile } from "@/types/database";

export function UsersView({ profiles }: { profiles: Profile[] }) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex h-11 items-center gap-1.5 rounded-[6px] bg-primary px-4 text-sm font-medium text-primary-text transition-opacity duration-150 hover:opacity-90 md:h-9"
        >
          <UserPlus className="h-4 w-4" strokeWidth={1.5} />
          <span>Create employee</span>
        </button>
      </div>

      {profiles.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[10px] border border-border bg-surface px-6 py-12 text-center">
          <UsersIcon className="mb-3 h-6 w-6 text-muted" strokeWidth={1.5} />
          <p className="text-sm text-muted">No user accounts found.</p>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="mt-4 flex h-11 items-center gap-1.5 rounded-[6px] bg-primary px-4 text-sm font-medium text-primary-text transition-opacity duration-150 hover:opacity-90 md:h-9"
          >
            <UserPlus className="h-4 w-4" strokeWidth={1.5} />
            <span>Create employee</span>
          </button>
        </div>
      ) : (
        <>
          {/* Mobile card layout (< 768px) */}
          <div className="space-y-3 md:hidden">
            {profiles.map((person) => (
              <article
                key={person.id}
                className="rounded-[10px] border border-border bg-surface p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-text">
                    {person.full_name}
                  </p>
                  <span className="inline-flex items-center rounded-full border border-border bg-sunken px-2 py-1 text-xs capitalize leading-none text-muted">
                    {person.role}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-muted">
                  Added {formatManilaDateTime(person.created_at)}
                </p>
              </article>
            ))}
          </div>

          {/* Desktop table (>= 768px) */}
          <div className="hidden overflow-x-auto rounded-[10px] border border-border bg-sunken md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface text-xs font-medium text-muted">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Created</th>
                </tr>
              </thead>
              <tbody>
                {profiles.map((person) => (
                  <tr
                    key={person.id}
                    className="h-11 border-b border-border last:border-b-0 transition-colors duration-150 hover:bg-raised"
                  >
                    <td className="px-4 font-medium text-text">
                      {person.full_name}
                    </td>
                    <td className="px-4">
                      <span className="inline-flex items-center rounded-full border border-border bg-surface px-2 py-1 text-xs capitalize leading-none text-muted">
                        {person.role}
                      </span>
                    </td>
                    <td className="px-4 text-muted">
                      {formatManilaDateTime(person.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <CreateEmployeeModal
        key={modalOpen ? "open" : "closed"}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}

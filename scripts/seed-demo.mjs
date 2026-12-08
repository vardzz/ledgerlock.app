import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function loadEnvLocal() {
  try {
    const envPath = resolve(process.cwd(), ".env.local");
    const content = readFileSync(envPath, "utf8");
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIndex = trimmed.indexOf("=");
      if (eqIndex === -1) continue;
      const key = trimmed.slice(0, eqIndex).trim();
      const value = trimmed.slice(eqIndex + 1).trim();
      if (key && !(key in process.env)) {
        process.env[key] = value;
      }
    }
  } catch {
    // Rely on existing process.env
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local",
  );
  process.exit(1);
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  const { data: existing } = await supabase
    .from("transactions")
    .select("id")
    .limit(1);

  if (existing && existing.length > 0) {
    console.log("Transactions already exist; skipping demo seed.");
    return;
  }

  const { data: profiles, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, role");

  if (profileError || !profiles || profiles.length === 0) {
    throw new Error("No profiles found. Run `npm run seed:users` first.");
  }

  const empA =
    profiles.find((p) => p.full_name === "Employee A") ??
    profiles.find((p) => p.role === "employee") ??
    profiles[0];
  const empB =
    profiles.find((p) => p.full_name === "Employee B") ??
    profiles.find((p) => p.id !== empA.id) ??
    empA;

  // 1. Normal income & expense entries by Employee A
  await supabase.from("transactions").insert([
    {
      type: "income",
      description: "Monthly Retainer — Client Alpha",
      amount: 4_500_000, // ₱45,000.00
      category: "Client Revenue",
      tx_date: "2026-12-01",
      created_by: empA.id,
    },
    {
      type: "expense",
      description: "Internet & Utilities",
      amount: 320_000, // ₱3,200.00
      category: "Utilities",
      tx_date: "2026-12-02",
      created_by: empA.id,
    },
    {
      type: "expense",
      description: "Software Subscriptions",
      amount: 487_000, // ₱4,870.00
      category: "Software",
      tx_date: "2026-12-03",
      created_by: empA.id,
    },
  ]);

  // 2. Demo scenario: Employee A adds Office Supplies ₱5,000, Employee B edits to ₱8,000
  const { data: officeTx, error: officeErr } = await supabase
    .from("transactions")
    .insert({
      type: "expense",
      description: "Office Supplies",
      amount: 500_000, // ₱5,000.00
      category: "Operations",
      tx_date: "2026-12-04",
      created_by: empA.id,
    })
    .select("id")
    .single();

  if (officeErr || !officeTx) {
    throw new Error(`Failed to insert Office Supplies: ${officeErr?.message}`);
  }

  await supabase
    .from("transactions")
    .update({
      amount: 800_000, // ₱8,000.00 (+60%)
      updated_by: empB.id,
    })
    .eq("id", officeTx.id);

  // 3. Soft-delete scenario: Employee A adds and soft-deletes Petty Cash Adjustment
  const { data: pettyTx } = await supabase
    .from("transactions")
    .insert({
      type: "expense",
      description: "Petty Cash Adjustment",
      amount: 150_000, // ₱1,500.00
      category: "Operations",
      tx_date: "2026-12-05",
      created_by: empA.id,
    })
    .select("id")
    .single();

  if (pettyTx) {
    await supabase
      .from("transactions")
      .update({
        is_deleted: true,
        updated_by: empA.id,
      })
      .eq("id", pettyTx.id);
  }

  console.log(
    "Demo scenario seeded. Open /flags and click Re-scan to generate flags for the seeded audit entries.",
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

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

function formatPeso(centavos) {
  return `₱${new Intl.NumberFormat("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(centavos / 100)}`;
}

function getManilaHour(isoString) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    hour12: false,
  }).formatToParts(new Date(isoString));
  const hour = Number.parseInt(
    parts.find((p) => p.type === "hour")?.value ?? "0",
    10,
  );
  return hour === 24 ? 0 : hour;
}

function evaluateEntry(entry, originalCreatorId, editCount) {
  const oldAmount =
    entry.old_value && typeof entry.old_value.amount === "number"
      ? entry.old_value.amount
      : null;
  const newAmount =
    entry.new_value && typeof entry.new_value.amount === "number"
      ? entry.new_value.amount
      : null;

  let score = 0;
  const reasons = [];

  if (
    entry.action === "update" &&
    oldAmount !== null &&
    newAmount !== null &&
    oldAmount > 0 &&
    newAmount !== oldAmount
  ) {
    const ratio = Math.abs(newAmount - oldAmount) / oldAmount;
    const pct = Math.round(ratio * 100);
    const direction = newAmount > oldAmount ? "up" : "down";
    if (ratio > 2.0) {
      score += 50;
      reasons.push(`amount ${direction} ${pct}% (over 200%)`);
    } else if (ratio > 0.5) {
      score += 30;
      reasons.push(`amount ${direction} ${pct}% (over 50%)`);
    }
  }

  if (entry.action === "delete") {
    score += 40;
    reasons.push("transaction was soft-deleted");
  }

  if (entry.action === "update" && editCount >= 3) {
    score += 30;
    reasons.push(`edited ${editCount} times`);
  }

  const manilaHour = getManilaHour(entry.created_at);
  if (manilaHour < 8 || manilaHour >= 18) {
    score += 20;
    reasons.push("changed outside business hours (8 AM–6 PM Asia/Manila)");
  }

  if (newAmount !== null && newAmount > 2_000_000) {
    score += 25;
    reasons.push(
      `amount (${formatPeso(newAmount)}) exceeds ${formatPeso(2_000_000)} threshold`,
    );
  }

  if (
    entry.action === "update" &&
    oldAmount !== null &&
    newAmount !== null &&
    newAmount > oldAmount &&
    newAmount >= 100_000 &&
    newAmount % 100_000 === 0 &&
    oldAmount % 100_000 !== 0
  ) {
    score += 15;
    reasons.push(
      `rounded up from ${formatPeso(oldAmount)} to ${formatPeso(newAmount)}`,
    );
  }

  if (
    (entry.action === "update" || entry.action === "delete") &&
    entry.user_id !== originalCreatorId
  ) {
    score += 10;
    reasons.push("changed by a user other than the original creator");
  }

  if (score < 25) return null;
  const risk = score >= 80 ? "high" : score >= 50 ? "medium" : "low";
  return { score, risk, reasons };
}

async function main() {
  const { data: profiles, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, role");

  if (profileError || !profiles || profiles.length === 0) {
    throw new Error("No profiles found. Run `npm run seed:users` first.");
  }

  const empA =
    profiles.find((p) => p.full_name === "Marco Santos") ??
    profiles.find((p) => p.role === "employee") ??
    profiles[0];
  const empB =
    profiles.find((p) => p.full_name === "Carlo Mendoza") ??
    profiles.find((p) => p.id !== empA.id && p.role === "employee") ??
    profiles.find((p) => p.id !== empA.id) ??
    empA;

  const { data: existingTxs } = await supabase
    .from("transactions")
    .select("description");
  const existingDescriptions = new Set(
    (existingTxs ?? []).map((t) => t.description),
  );

  // 1. Baseline entries if DB is empty
  if (!existingDescriptions.has("Monthly Retainer — Client Alpha")) {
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
  }

  // 2. Medium-risk scenario: Employee A adds Office Supplies ₱5,000, Employee B edits to ₱8,000
  if (!existingDescriptions.has("Office Supplies")) {
    const { data: officeTx } = await supabase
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

    if (officeTx) {
      await supabase
        .from("transactions")
        .update({ amount: 800_000, updated_by: empB.id })
        .eq("id", officeTx.id);
    }
  }

  // 3. Low-risk soft-delete scenario: Petty Cash Adjustment
  if (!existingDescriptions.has("Petty Cash Adjustment")) {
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
        .update({ is_deleted: true, updated_by: empA.id })
        .eq("id", pettyTx.id);
    }
  }

  // 4. High-risk suspicious scenario: Employee A records Warehouse Equipment ₱4,870,
  //    Employee B edits it 3 times into a round ₱25,000 (+413%, >₱20k, 3 edits, diff user)
  if (!existingDescriptions.has("Warehouse Equipment")) {
    const { data: whTx } = await supabase
      .from("transactions")
      .insert({
        type: "expense",
        description: "Warehouse Equipment",
        amount: 487_000, // ₱4,870.00
        category: "Equipment",
        tx_date: "2026-12-06",
        created_by: empA.id,
      })
      .select("id")
      .single();

    if (whTx) {
      await supabase
        .from("transactions")
        .update({ amount: 1_000_000, updated_by: empB.id }) // ₱10,000 (round inflation)
        .eq("id", whTx.id);
      await supabase
        .from("transactions")
        .update({ amount: 1_650_000, updated_by: empB.id }) // ₱16,500
        .eq("id", whTx.id);
      await supabase
        .from("transactions")
        .update({ amount: 2_500_000, updated_by: empB.id }) // ₱25,000 (3rd edit, >₱20k)
        .eq("id", whTx.id);
    }
  }

  // 5. Medium-risk scenario: Delivery Van Repair ₱4,250 -> ₱9,000 (+112%, round inflation, diff user)
  if (!existingDescriptions.has("Delivery Van Repair")) {
    const { data: vanTx } = await supabase
      .from("transactions")
      .insert({
        type: "expense",
        description: "Delivery Van Repair",
        amount: 425_000, // ₱4,250.00
        category: "Maintenance",
        tx_date: "2026-12-07",
        created_by: empA.id,
      })
      .select("id")
      .single();

    if (vanTx) {
      await supabase
        .from("transactions")
        .update({ amount: 900_000, updated_by: empB.id }) // ₱9,000.00
        .eq("id", vanTx.id);
    }
  }

  // 6. Low-risk large entry: Executive Travel Advance ₱28,500
  if (!existingDescriptions.has("Executive Travel Advance")) {
    await supabase.from("transactions").insert({
      type: "expense",
      description: "Executive Travel Advance",
      amount: 2_850_000, // ₱28,500.00
      category: "Travel",
      tx_date: "2026-12-07",
      created_by: empB.id,
    });
  }

  // 7. Asset, Liability, and Equity baseline entries
  if (!existingDescriptions.has("Cash Register Float")) {
    const { error } = await supabase.from("transactions").insert({
      type: "asset",
      description: "Cash Register Float",
      amount: 1_500_000, // ₱15,000.00
      category: "Cash on Hand",
      tx_date: "2026-12-01",
      created_by: empA.id,
    });
    if (error) {
      throw new Error(
        `Failed to insert asset entry (${error.message}). Run supabase/migrations/005_tx_type_accounting.sql in Supabase SQL Editor first.`,
      );
    }
  }

  if (!existingDescriptions.has("Supplier Payable — ABC Corp")) {
    const { error } = await supabase.from("transactions").insert({
      type: "liability",
      description: "Supplier Payable — ABC Corp",
      amount: 1_200_000, // ₱12,000.00
      category: "Accounts Payable",
      tx_date: "2026-12-03",
      created_by: empA.id,
    });
    if (error) {
      throw new Error(
        `Failed to insert liability entry (${error.message}). Run supabase/migrations/005_tx_type_accounting.sql in Supabase SQL Editor first.`,
      );
    }
  }

  if (!existingDescriptions.has("Owner Capital Contribution")) {
    const { error } = await supabase.from("transactions").insert({
      type: "equity",
      description: "Owner Capital Contribution",
      amount: 10_000_000, // ₱100,000.00
      category: "Owner's Equity",
      tx_date: "2026-12-01",
      created_by: empA.id,
    });
    if (error) {
      throw new Error(
        `Failed to insert equity entry (${error.message}). Run supabase/migrations/005_tx_type_accounting.sql in Supabase SQL Editor first.`,
      );
    }
  }

  // Run detector across all audit_logs and insert missing flags
  const [{ data: logs }, { data: txs }, { data: existingFlags }] =
    await Promise.all([
      supabase.from("audit_logs").select("*").order("seq", { ascending: true }),
      supabase.from("transactions").select("id, created_by"),
      supabase.from("flags").select("audit_seq"),
    ]);

  const creatorByTx = new Map((txs ?? []).map((t) => [t.id, t.created_by]));
  const existingSeqs = new Set((existingFlags ?? []).map((f) => f.audit_seq));
  const editCounts = new Map();
  const toInsert = [];

  for (const entry of logs ?? []) {
    if (entry.action === "update") {
      editCounts.set(
        entry.transaction_id,
        (editCounts.get(entry.transaction_id) ?? 0) + 1,
      );
    }
    if (existingSeqs.has(entry.seq)) continue;

    const result = evaluateEntry(
      entry,
      creatorByTx.get(entry.transaction_id) ?? entry.user_id,
      editCounts.get(entry.transaction_id) ?? 0,
    );
    if (result) {
      toInsert.push({
        audit_seq: entry.seq,
        transaction_id: entry.transaction_id,
        risk: result.risk,
        score: result.score,
        reasons: result.reasons,
      });
    }
  }

  if (toInsert.length > 0) {
    await supabase.from("flags").upsert(toInsert, {
      onConflict: "audit_seq",
      ignoreDuplicates: true,
    });
  }

  console.log(
    `Demo scenario seeded. Evaluated ${(logs ?? []).length} audit entries; created ${toInsert.length} review flags.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

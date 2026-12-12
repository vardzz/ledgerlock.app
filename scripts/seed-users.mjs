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
    // Rely on existing process.env if .env.local is not present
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

const USERS = [
  {
    email: "admin@ledgerlock.local",
    password: "Password123!",
    fullName: "Elena Reyes",
    role: "admin",
  },
  {
    email: "employee1@ledgerlock.local",
    password: "Password123!",
    fullName: "Marco Santos",
    role: "employee",
  },
  {
    email: "employee2@ledgerlock.local",
    password: "Password123!",
    fullName: "Carlo Mendoza",
    role: "employee",
  },
];

async function main() {
  const { data: existingList, error: listError } =
    await supabase.auth.admin.listUsers();
  if (listError) {
    throw listError;
  }

  for (const spec of USERS) {
    let userId = existingList.users.find((u) => u.email === spec.email)?.id;

    if (!userId) {
      const { data, error } = await supabase.auth.admin.createUser({
        email: spec.email,
        password: spec.password,
        email_confirm: true,
        user_metadata: { full_name: spec.fullName },
      });

      if (error) {
        throw new Error(`Failed to create ${spec.email}: ${error.message}`);
      }
      userId = data.user.id;
      console.log(`Created user: ${spec.email} (${userId})`);
    } else {
      console.log(`User already exists: ${spec.email} (${userId})`);
    }

    const { error: profileError } = await supabase.from("profiles").upsert({
      id: userId,
      full_name: spec.fullName,
      role: spec.role,
    });

    if (profileError) {
      throw new Error(
        `Failed to update profile for ${spec.email}: ${profileError.message}`,
      );
    }

    console.log(`Ensured profile role=${spec.role} for ${spec.email}`);
  }

  console.log("Done seeding Phase 1 users.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

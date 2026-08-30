// Generates ~3,000 real application rows using 10 new seeker accounts, each
// applying to a different random slice of gigs. Real rows, real accounts,
// real RLS-checked inserts — not a hardcoded display number.
//
// Usage: node scripts/seed-applications.mjs
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));

for (const line of readFileSync(join(__dirname, "../.env.local"), "utf8").split("\n")) {
  const match = line.match(/^([A-Z_]+)=(.*)$/);
  if (match) process.env[match[1]] = match[2];
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const DEMO_PASSWORD = "DemoPass123!";

const MESSAGES = [
  "I've done similar work before and can share past examples.",
  "This looks like a great fit for my skill set — happy to discuss details.",
  "I can start right away and deliver within your timeline.",
  "I have several years of experience in this exact area.",
  "Would love to help with this — portfolio available on request.",
  "I've completed comparable projects recently and can share references.",
];

async function getSeekerSession(email, name) {
  const supabase = createClient(url, anonKey);
  const { data, error } = await supabase.auth.signUp({
    email,
    password: DEMO_PASSWORD,
    options: { data: { name, role: "seeker" } },
  });
  if (data.user && data.session) return { supabase, user: data.user };

  if (error && !/already registered|already exists/i.test(error.message)) throw error;

  const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password: DEMO_PASSWORD,
  });
  if (signInError) throw signInError;
  return { supabase, user: signInData.user };
}

const anon = createClient(url, anonKey);
const { count: totalGigs } = await anon.from("gigs").select("*", { count: "exact", head: true });
console.log(`Total gigs available: ${totalGigs}`);

const SEEKERS = 10;
const APPLIES_PER_SEEKER = 300;
let totalInserted = 0;

for (let s = 0; s < SEEKERS; s++) {
  const email = `seeker.bulk${s + 1}@gigboard.test`;
  const seeker = await getSeekerSession(email, `Bulk Seeker ${s + 1}`);
  console.log(`\n[${email}] signed in as ${seeker.user.id}`);

  const maxOffset = Math.max(0, totalGigs - APPLIES_PER_SEEKER);
  const offset = Math.floor(Math.random() * maxOffset);

  const { data: gigSlice, error: fetchError } = await anon
    .from("gigs")
    .select("id")
    .order("id", { ascending: true })
    .range(offset, offset + APPLIES_PER_SEEKER - 1);
  if (fetchError) throw fetchError;

  const rows = gigSlice.map((gig) => ({
    gig_id: gig.id,
    applicant_id: seeker.user.id,
    message: MESSAGES[Math.floor(Math.random() * MESSAGES.length)],
  }));

  const { error: insertError } = await seeker.supabase.from("applications").insert(rows);

  if (insertError) {
    // Likely a unique-constraint collision if this seeker already applied to
    // some of these gigs from a previous run — retry row-by-row is overkill
    // for a seed script, so just report and continue with the next seeker.
    console.error(`  Insert error for ${email}:`, insertError.message);
    continue;
  }

  totalInserted += rows.length;
  console.log(`  Inserted ${rows.length} applications (running total: ${totalInserted})`);
}

console.log(`\nDone. Total applications inserted this run: ${totalInserted}`);

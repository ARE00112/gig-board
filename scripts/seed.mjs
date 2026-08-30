// Seeds the Supabase project with demo accounts (one poster, two seekers)
// and a large, varied set of gigs/applications so the app has realistic
// content instead of empty states.
//
// This script is NOT idempotent — re-running it appends duplicate gigs. If
// you've already seeded once, clear existing data first in the Supabase SQL
// editor:
//   delete from applications;
//   delete from gigs;
//
// Usage: node scripts/seed.mjs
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

if (!url || !anonKey) {
  throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local");
}

const DEMO_PASSWORD = "DemoPass123!";

async function signUpOrSignIn(email, name, role) {
  const supabase = createClient(url, anonKey);
  const { data, error } = await supabase.auth.signUp({
    email,
    password: DEMO_PASSWORD,
    options: { data: { name, role } },
  });

  if (data.user && data.session) {
    console.log(`Created ${email} (${role})`);
    return { supabase, user: data.user };
  }

  if (error && !/already registered|already exists/i.test(error.message)) {
    throw error;
  }

  const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password: DEMO_PASSWORD,
  });
  if (signInError) throw signInError;
  console.log(`Signed in as existing ${email} (${role})`);
  return { supabase, user: signInData.user };
}

async function insertGig(as, gig) {
  const { data, error } = await as.supabase
    .from("gigs")
    .insert({ owner_id: as.user.id, title: gig.title, description: gig.description, budget: gig.budget })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

async function applyTo(as, gigId, message) {
  const { error } = await as.supabase
    .from("applications")
    .insert({ gig_id: gigId, applicant_id: as.user.id, message });
  if (error) throw error;
}

async function acceptApplicant(owner, gigId, applicantId) {
  const { data: app, error: findError } = await owner.supabase
    .from("applications")
    .select("id")
    .eq("gig_id", gigId)
    .eq("applicant_id", applicantId)
    .single();
  if (findError) throw findError;

  await owner.supabase.from("applications").update({ status: "accepted" }).eq("id", app.id);
  await owner.supabase
    .from("applications")
    .update({ status: "rejected" })
    .eq("gig_id", gigId)
    .neq("id", app.id);
  await owner.supabase.from("gigs").update({ status: "in_progress" }).eq("id", gigId);
}

const poster = await signUpOrSignIn("demo.poster@gigboard.test", "Alex Poster", "poster");
const seeker = await signUpOrSignIn("demo.seeker@gigboard.test", "Sam Seeker", "seeker");
const seeker2 = await signUpOrSignIn("demo.seeker2@gigboard.test", "Jordan Rivera", "seeker");

const GIGS = [
  // Design
  { title: "Redesign Marketing Website", description: "Refresh our marketing site: new homepage, pricing page, and a blog template. Should be fully responsive and fast.", budget: 1200 },
  { title: "Design a Modern Logo for a Coffee Brand", description: "New coffee subscription startup needs a clean, modern logo with 2-3 color variations and a simple style guide.", budget: 350 },
  { title: "Create a Figma Design System for Our SaaS", description: "Build a component library in Figma (buttons, forms, cards, navigation) matching our existing brand colors.", budget: 900 },
  { title: "Illustrate 10 Custom Icons for Mobile App", description: "Need a consistent set of 10 line-style icons for our app's onboarding and settings screens.", budget: 250 },
  { title: "Logo & Brand Identity Package", description: "Full brand identity including logo, color palette, and typography guide for a coffee subscription startup.", budget: 800 },

  // Development
  { title: "Build Mobile App Onboarding Flow", description: "Need a 4-screen onboarding flow (welcome, permissions, profile setup, done) for our React Native app.", budget: 2500 },
  { title: "Fix React Performance Bug", description: "Our dashboard re-renders excessively on filter changes. Need someone to profile and fix the root cause.", budget: 150 },
  { title: "Build a REST API for Inventory Management", description: "Design and implement a REST API (Node/Express) for tracking warehouse inventory across 3 locations.", budget: 1800 },
  { title: "Integrate Stripe Payments into Next.js App", description: "Add Stripe Checkout and webhook handling for subscription billing to an existing Next.js app.", budget: 600 },
  { title: "Migrate Legacy jQuery App to React", description: "Incrementally migrate a 5-year-old jQuery admin panel to React without downtime.", budget: 2200 },

  // Writing
  { title: "Write SEO Blog Content (10 Articles)", description: "10 SEO-optimized blog posts (800-1200 words each) about personal finance topics. Keyword list provided.", budget: 400 },
  { title: "Ghostwrite a Founder's LinkedIn Posts (1 Month)", description: "Write 12 LinkedIn posts in a founder's voice about building a B2B startup, based on a weekly call.", budget: 500 },
  { title: "Write Product Descriptions for E-commerce Store", description: "Write compelling, on-brand product descriptions for 40 SKUs in a home goods store.", budget: 300 },
  { title: "Edit and Proofread a 200-Page Manuscript", description: "Line edit and proofread a completed novel manuscript for grammar, consistency, and flow.", budget: 700 },

  // Marketing
  { title: "Run a 30-Day Instagram Growth Campaign", description: "Plan and execute a 30-day organic growth campaign for a fitness brand's Instagram account.", budget: 800 },
  { title: "Set Up Google Ads Campaign for Local Business", description: "Set up and optimize a Google Ads campaign for a local dental practice, targeting nearby searches.", budget: 450 },
  { title: "Plan a Product Launch Marketing Strategy", description: "Create a go-to-market plan (channels, timeline, messaging) for a new consumer app launch.", budget: 1200 },
  { title: "Optimize Email Marketing Funnel", description: "Audit and improve an existing Klaviyo email flow to increase open and click-through rates.", budget: 350 },

  // Video
  { title: "Edit a 10-Minute YouTube Video", description: "Edit raw footage into a polished 10-minute video with captions, music, and simple transitions.", budget: 200 },
  { title: "Create Motion Graphics for Product Demo", description: "Produce a 60-second animated explainer video for a SaaS product landing page.", budget: 650 },
  { title: "Produce a 30-Second Instagram Reel Ad", description: "Turn provided clips into a fast-paced, on-brand 30-second Reel ad with captions.", budget: 300 },
  { title: "Edit Wedding Video Highlights Reel", description: "Edit a 3-5 minute wedding highlights reel from several hours of raw ceremony/reception footage.", budget: 500 },

  // Data
  { title: "Build a Sales Analytics Dashboard", description: "Build a dashboard (Looker Studio or similar) visualizing monthly sales, churn, and LTV from our data warehouse.", budget: 1100 },
  { title: "Clean and Analyze Survey Data in Excel", description: "Clean a messy 2,000-response customer survey export and summarize key findings in Excel.", budget: 250 },
  { title: "Create a Financial Reporting Dashboard in Looker", description: "Build a recurring financial reporting dashboard pulling from our accounting software's data export.", budget: 900 },
  { title: "Analyze Customer Churn Data", description: "Analyze a year of subscription data to identify the top predictors of customer churn.", budget: 400 },
];

const gigIds = {};
for (const gig of GIGS) {
  const id = await insertGig(poster, gig);
  gigIds[gig.title] = id;
}
console.log(`\nInserted ${GIGS.length} gigs, all owned by the poster account.`);

// Mark a few as completed.
for (const title of ["Logo & Brand Identity Package", "Analyze Customer Churn Data"]) {
  await poster.supabase.from("gigs").update({ status: "completed" }).eq("id", gigIds[title]);
}

// Scatter pending applications from both seekers across several open gigs.
const applications = [
  [seeker, "Build a REST API for Inventory Management", "I've built inventory/warehouse APIs for two other clients — happy to share references."],
  [seeker2, "Integrate Stripe Payments into Next.js App", "I've integrated Stripe Checkout + webhooks in production Next.js apps multiple times."],
  [seeker, "Illustrate 10 Custom Icons for Mobile App", "I do icon sets on the side — portfolio available on request."],
  [seeker2, "Set Up Google Ads Campaign for Local Business", "I run local-business Google Ads campaigns full-time, can share past performance data."],
  [seeker, "Edit a 10-Minute YouTube Video", "I edit long-form YouTube content weekly for a few creators, quick turnaround."],
  [seeker2, "Create a Financial Reporting Dashboard in Looker", "Built several finance dashboards in Looker Studio for SaaS companies."],
];
for (const [applicant, title, message] of applications) {
  await applyTo(applicant, gigIds[title], message);
}

// Two gigs move to "in progress" via a real apply + accept flow.
await applyTo(seeker, gigIds["Build Mobile App Onboarding Flow"], "I specialize in React Native onboarding flows and design-system-accurate implementations.");
await acceptApplicant(poster, gigIds["Build Mobile App Onboarding Flow"], seeker.user.id);

await applyTo(seeker2, gigIds["Build a Sales Analytics Dashboard"], "I've built sales dashboards on Looker Studio and BigQuery for a few e-commerce clients.");
await acceptApplicant(poster, gigIds["Build a Sales Analytics Dashboard"], seeker2.user.id);

console.log("\nSeed complete.");
console.log("Demo accounts (password for all: DemoPass123!):");
console.log("  demo.poster@gigboard.test   (posts gigs, reviews applicants)");
console.log("  demo.seeker@gigboard.test   (applies to gigs)");
console.log("  demo.seeker2@gigboard.test  (applies to gigs)");

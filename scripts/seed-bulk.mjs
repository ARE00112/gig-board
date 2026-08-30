// Generates and inserts ~5,000 real, procedurally-varied gig rows owned by
// the demo poster account, so stats like "Gigs Posted" reflect real data
// instead of a hardcoded number. Run scripts/seed.mjs first.
//
// Usage: node scripts/seed-bulk.mjs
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
const supabase = createClient(url, anonKey);

const { data: signIn, error: signInError } = await supabase.auth.signInWithPassword({
  email: "demo.poster@gigboard.test",
  password: "DemoPass123!",
});
if (signInError) throw signInError;
const ownerId = signIn.user.id;

const TEMPLATES = {
  development: {
    verbs: ["Build", "Fix", "Optimize", "Migrate", "Integrate", "Refactor", "Debug", "Launch", "Scale", "Automate", "Set Up", "Rebuild"],
    subjects: ["a React dashboard", "a Node.js API", "a Shopify storefront", "a mobile app", "a WordPress site", "a Stripe integration", "a CI/CD pipeline", "a GraphQL backend", "a Chrome extension", "a Next.js website", "an authentication system", "a payment gateway", "a real-time chat feature", "a data pipeline", "a Docker deployment", "a Supabase backend", "a REST API", "an admin panel", "a booking system", "a search feature"],
    qualifiers: ["for a startup", "for an e-commerce brand", "for a SaaS product", "for a nonprofit", "for a local business", "before a product launch", "with a tight deadline", "from scratch", "for a client project", ""],
    budgetRange: [150, 3000],
    desc: (subject) => `Looking for an experienced developer to work on ${subject}. Clear requirements provided, good communication expected.`,
  },
  design: {
    verbs: ["Design", "Redesign", "Create", "Refresh", "Illustrate", "Polish", "Prototype", "Rebrand"],
    subjects: ["a mobile app UI", "a marketing website", "a logo and brand kit", "a pitch deck", "a set of social media graphics", "an icon set", "a landing page", "a product packaging design", "a Figma design system", "an email newsletter template", "a business card", "a merchandise line", "an app onboarding flow", "a dashboard UI"],
    qualifiers: ["for a coffee brand", "for a fitness startup", "for a fintech app", "for a local restaurant", "for a fashion label", "for a B2B SaaS company", "for a nonprofit", "for a personal portfolio", ""],
    budgetRange: [150, 2000],
    desc: (subject) => `Need a designer to create ${subject} with a clean, modern aesthetic. Reference examples can be shared.`,
  },
  writing: {
    verbs: ["Write", "Ghostwrite", "Edit", "Proofread", "Draft", "Rewrite"],
    subjects: ["10 SEO blog articles", "a set of product descriptions", "a founder's LinkedIn posts", "an email newsletter series", "a company's About page", "a whitepaper", "a set of landing page copy", "a book manuscript", "a script for a YouTube video", "a set of case studies", "a press release", "an FAQ page"],
    qualifiers: ["on personal finance topics", "for a SaaS product", "for a health brand", "for a B2B company", "in a conversational tone", "with SEO keywords provided", "for a technical audience", ""],
    budgetRange: [80, 1200],
    desc: (subject) => `Need a strong writer to produce ${subject}. Must be able to match brand voice and hit deadlines.`,
  },
  marketing: {
    verbs: ["Run", "Plan", "Launch", "Optimize", "Manage", "Set Up"],
    subjects: ["a 30-day Instagram growth campaign", "a Google Ads campaign", "an email marketing funnel", "a product launch strategy", "a TikTok content calendar", "an influencer outreach campaign", "a referral program", "a Facebook Ads campaign", "an SEO audit", "a brand awareness campaign"],
    qualifiers: ["for a local business", "for an e-commerce store", "for a mobile app", "for a B2B SaaS company", "on a limited budget", "targeting Gen Z", ""],
    budgetRange: [150, 2000],
    desc: (subject) => `Looking for a marketer to plan and execute ${subject}, with clear reporting on results.`,
  },
  video: {
    verbs: ["Edit", "Produce", "Create", "Film", "Animate"],
    subjects: ["a 10-minute YouTube video", "a 30-second Instagram Reel ad", "a wedding highlights reel", "a product demo animation", "a podcast video clip series", "a corporate explainer video", "a motion graphics intro", "a customer testimonial video", "a real estate walkthrough video"],
    qualifiers: ["with captions and music", "in a fast-paced editing style", "for a product launch", "for social media", "with brand colors applied", ""],
    budgetRange: [100, 1500],
    desc: (subject) => `Need a video editor/creator to produce ${subject}, polished and ready to publish.`,
  },
  data: {
    verbs: ["Build", "Clean", "Analyze", "Create", "Automate"],
    subjects: ["a sales analytics dashboard", "a customer churn analysis", "a financial reporting dashboard", "a survey data cleanup", "a data pipeline in Python", "a Looker Studio dashboard", "an Excel automation script", "a marketing attribution model", "an inventory tracking spreadsheet"],
    qualifiers: ["from a data warehouse export", "for monthly reporting", "using Python and Pandas", "in Looker Studio", "for an e-commerce store", ""],
    budgetRange: [150, 2000],
    desc: (subject) => `Need someone comfortable with data to deliver ${subject}, with clear documentation.`,
  },
};

const CATEGORIES = Object.keys(TEMPLATES);
const TOTAL = 5000;
const PER_CATEGORY = Math.floor(TOTAL / CATEGORIES.length);

const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const rows = [];
for (const category of CATEGORIES) {
  const t = TEMPLATES[category];
  for (let i = 0; i < PER_CATEGORY; i++) {
    const verb = rand(t.verbs);
    const subject = rand(t.subjects);
    const qualifier = rand(t.qualifiers);
    const title = `${verb} ${subject}${qualifier ? " " + qualifier : ""}`.trim();
    const [min, max] = t.budgetRange;
    const budget = Math.round(randInt(min, max) / 10) * 10;
    rows.push({
      owner_id: ownerId,
      title,
      description: t.desc(subject),
      budget,
      category,
    });
  }
}

console.log(`Generated ${rows.length} gigs across ${CATEGORIES.length} categories. Inserting in batches...`);

const BATCH = 500;
let inserted = 0;
for (let i = 0; i < rows.length; i += BATCH) {
  const batch = rows.slice(i, i + BATCH);
  const { error } = await supabase.from("gigs").insert(batch);
  if (error) {
    console.error(`Batch starting at ${i} failed:`, error.message);
    process.exit(1);
  }
  inserted += batch.length;
  console.log(`Inserted ${inserted} / ${rows.length}`);
}

console.log("\nBulk seed complete.");

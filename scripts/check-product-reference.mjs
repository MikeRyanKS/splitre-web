// Drift guard for docs/PRODUCT_REFERENCE.md. Run: npm run check:product-ref
//
// PRODUCT_REFERENCE.md is a marketing-safe SUBSET of the app repo's private
// docs/HOW_IT_WORKS_splitRe.md, mirrored here so a blog run that has only this
// public repository still has accurate product truth. Two things can go wrong
// with a mirror, and this script checks for both:
//
//   1. It goes stale. The source moves and nobody re-mirrors, so the "truth"
//      the writer relies on quietly stops being true.
//   2. Somebody re-mirrors carelessly and pastes the whole private doc in,
//      publishing internal material into a PUBLIC repo.
//
// So: the Mirrored date must be recent, the stamped source commit must still be
// the newest commit touching the source file (checked only when the private app
// repo happens to be reachable), no plan or pack price may appear (lib/pricing.ts
// owns those), and none of the internal markers may come back.
//
// `--max-age=60` fails when the Mirrored date is older than 60 days.
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { plans, paygPacks } from "../lib/pricing.ts";

const root = join(fileURLToPath(import.meta.url), "..", "..");
const REF = "docs/PRODUCT_REFERENCE.md";
const SOURCE = "docs/HOW_IT_WORKS_splitRe.md";
const errors = [];
const fail = (msg) => errors.push(msg);

if (!existsSync(join(root, REF))) {
  console.error(REF + " is missing. It is the product truth a cloud blog run depends on.");
  process.exit(1);
}
const ref = readFileSync(join(root, REF), "utf8");

// ---- 1. freshness --------------------------------------------------------
const mirrored = ref.match(/^\*\*Mirrored:\*\* (\d{4}-\d{2}-\d{2})/m);
if (!mirrored) {
  fail(REF + ': needs a "**Mirrored:** YYYY-MM-DD" line');
} else {
  const age = (Date.now() - Date.parse(mirrored[1])) / 864e5;
  const maxAgeArg = process.argv.find((a) => a.startsWith("--max-age="));
  const maxAge = maxAgeArg ? maxAgeArg.split("=")[1] : null;
  if (Date.parse(mirrored[1]) > Date.now() + 864e5) fail(REF + ": Mirrored date is in the future");
  if (maxAge && age > Number(maxAge)) {
    fail(REF + ": Mirrored " + mirrored[1] + " is " + Math.floor(age) + " days old (limit " + maxAge + "). Re-read " + SOURCE + " in the app repo, refresh the subset, and update the date and commit stamp.");
  }
}

// ---- 2. source commit stamp ----------------------------------------------
const stamp = ref.match(/at commit `([0-9a-f]{7,40})`/);
if (!stamp) {
  fail(REF + ": needs an \"at commit `<sha>`\" stamp naming the source commit");
} else {
  // The app repo is private and absent in CI; only check when it is reachable.
  const candidates = [join(root, "..", ".."), join(root, "..")];
  const appRepo = candidates.find((d) => existsSync(join(d, SOURCE)) && existsSync(join(d, ".git")));
  if (!appRepo) {
    console.log("check:product-ref: app repo not reachable here, skipping the commit-stamp check (stamped " + stamp[1] + ")");
  } else {
    try {
      const latest = execFileSync("git", ["log", "-1", "--format=%h", "--", SOURCE], { cwd: appRepo, encoding: "utf8" }).trim();
      if (latest && !latest.startsWith(stamp[1]) && !stamp[1].startsWith(latest)) {
        fail(REF + ": stamped source commit " + stamp[1] + " but " + SOURCE + " has since moved to " + latest + ". Re-read it and refresh the subset.");
      }
    } catch {
      console.log("check:product-ref: could not read the app repo's git log, skipping the commit-stamp check");
    }
  }
}

// ---- 3. no prices (lib/pricing.ts owns them) -----------------------------
const forbidden = new Map();
for (const p of plans) {
  for (const n of [p.monthly, p.annual, p.annualPerMonth]) forbidden.set(n, p.name + " price");
}
for (const k of paygPacks) forbidden.set(k.price, k.credits + "-credit pack price");
ref.split("\n").forEach((line, i) => {
  for (const m of line.matchAll(/\$(\d[\d,]*)/g)) {
    const n = Number(m[1].replace(/,/g, ""));
    if (forbidden.has(n)) {
      fail(REF + ":" + (i + 1) + ": quotes $" + m[1] + " (" + forbidden.get(n) + "). Prices belong in lib/pricing.ts; link /pricing instead.");
    }
  }
});

// ---- 4. internal material must not come back -----------------------------
// Each of these appears in the private source doc and must stay out of a public repo.
const internal = [
  [/^#+ *Admin Panel/im, "the Admin Panel section"],
  [/Measuring which campaigns/i, "the campaign-attribution section"],
  [/\bcancel_at_period_end\b/, "a payment-processor implementation detail"],
  [/\btrialing\b/, "an internal subscription-status value"],
  [/\bamended_from_deal_id\b|\bcap_opening_period\b/, "a database column name"],
  [/\b(MRR|ARR)\b/, "internal revenue metrics"],
  [/Demo Leads/i, "the admin console's Demo Leads table"],
  [/\butm_[a-z]+\b/, "campaign tag names"],
  [/Google Analytics|Microsoft Clarity/i, "the analytics stack"],
  [/SettingsBilling|Subscribe\.tsx|check-docs\.mjs/, "an internal file path"],
  [/\bedge function\b/i, "an internal function name"],
];
for (const pair of internal) {
  if (pair[0].test(ref)) {
    fail(REF + ": contains " + pair[1] + ", which is internal and must not be in a public repo. Re-mirror as a subset, not a copy.");
  }
}

if (errors.length) {
  console.error("check:product-ref found " + errors.length + " problem" + (errors.length > 1 ? "s" : "") + ":\n");
  for (const e of errors) console.error("  " + e);
  console.error("\n" + REF + " is a deliberately narrowed mirror. Keep it current, keep it safe to publish.");
  process.exit(1);
}
console.log("check:product-ref ok (mirrored " + (mirrored ? mirrored[1] : "?") + ", source commit " + (stamp ? stamp[1] : "?") + ", " + ref.split("\n").length + " lines)");

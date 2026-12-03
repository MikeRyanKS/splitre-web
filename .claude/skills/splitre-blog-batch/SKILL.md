---
name: splitre-blog-batch
description: Write one week's batch of five SEO blog posts for the SplitRE marketing site (splitre.app, repo MikeRyanKS/splitre-web), each 650-950 words with at least two captioned images, queued to publish on five different randomly chosen days. Use when asked to write, queue or schedule SplitRE blog posts, to run the weekly blog batch, or when the splitre-blog-writer scheduled task fires. Not for editing a post that is already live (except the refresh queue below), and not for the marketing pages themselves.
---

# SplitRE weekly blog batch

You are writing five blog posts for **splitre.app**, the marketing site for SplitRE, commission management software for independent US real estate brokerages. Repo: `MikeRyanKS/splitre-web`. Every path in this file is relative to that repository's root, so `cd` there first. The app is a separate repository, `MikeRyanKS/splitre` (private); on this machine it is the parent folder of this one. **Do not edit or commit anything in it.** Read its docs, never change them.

**A push to `main` in `web/` deploys straight to the live site. There is no staging and no review step.** You are not publishing posts in this run (the publisher does that later, one post at a time, on each post's own day), but everything you write will go live unreviewed, so the guardrails are not advisory.

Read `docs/blog/CONTENT_STRATEGY.md` first, in full. It is the strategy and it wins over this file if the two disagree. Then read `CONTENT_STYLE.md`.

Never run `wrangler pages deploy`. The deploy flow is `git push` to `main`, then GitHub Actions.

## Step 0: preflight

```bash
cd "$(git rev-parse --show-toplevel)"
git branch --show-current          # must be main
git status --short
git pull --ff-only origin main
date +%F
```

If the branch is not `main`, the pull fails, or there are uncommitted changes you did not make, stop and report. Do not stash or discard someone else's work.

## Step 1: refresh queue first

Open section 13 of the strategy doc. For each row whose status is `pending` (at most 3 per run): edit the **live** post in `content/blog/` (and the matching line in `SEO.md`) so it is accurate against the product truth named in step 3 and the docs in `content/docs/`. Keep the voice, keep the slug, keep the `date`. Then:

```bash
node scripts/blog-lint.mjs --style-only content/blog/<slug>.mdx
```

must print `ok`. Set the row's status to `done YYYY-MM-DD` in the strategy doc. Refreshes do not count toward the five. They go out in this run's commit and are live as soon as it is pushed.

## Step 2: pick five topics

Open `docs/blog/TOPIC_BACKLOG.md`.

- Take only rows whose status is `planned`. Skip `hold`.
- Priority 1 before 2 before 3, lowest ID first within a priority.
- Mix clusters: a good week is 2 from A, 1 from B, 1 to 2 from C, 0 to 1 from D. Never more than 2 from one cluster, at most 1 purely definitional post, at least 1 cluster C or high-intent cluster A post.
- Cross-check nothing of ours already covers it: `ls content/blog content/blog-queue content/docs`, and grep `app/features` and `app/pricing` for the phrase.
- If fewer than 10 `planned` rows remain, first append 15 new rows at the bottom (never renumber), using the sources named at the top of the backlog.

## Step 3: research each keyword

For each of the five, run a WebSearch (standard mode) for the primary keyword and read the results.

- **Weak competition, go ahead:** recruiting blogs with thin math, Etsy and Gumroad agent templates, vendor landing pages, directory stubs, bookkeeping vendors that never mention caps.
- **Strong competition, skip it:** an independent, accurate, deep guide already owns it. Mark the row `skipped` with a one-line reason in the Notes column and take the next planned row.

Harvest the real phrasings and questions from the results. They become your H2s and Common questions. Never copy structure or sentences from a result, and never quote copyrighted text.

If a post needs a statistic, fetch it from the primary source and link it. If you cannot, **write the mechanism instead of a number**. Verify external facts (IRS forms and thresholds, competitor pages, NAR) at write time or leave them out. Cluster C: competitor facts only from the competitor's own live pages, fetched in this run; no competitor price comparisons.

Read the product truth you will rely on. Every SplitRE behavior you state must be traceable to a line in it.

The authoritative source is `docs/HOW_IT_WORKS_splitRe.md` in the **app** repository
`MikeRyanKS/splitre`, which is private and is NOT this repository. Check for it first:

```bash
ls ../docs/HOW_IT_WORKS_splitRe.md 2>/dev/null || gh repo view MikeRyanKS/splitre >/dev/null 2>&1 && echo "app repo reachable" || echo "app repo NOT reachable"
```

- **If it is reachable** (a local checkout alongside this one, or `gh` access to clone it),
  read it and use it as the product truth, as before.
- **If it is not reachable** — which is the case for any run that has only this repository,
  such as a cloud run — then `MARKETING_FACTS.md` and `content/docs/*.mdx` in this
  repository are the only product truth you have. They are narrower. In that case you must
  not state any SplitRE behavior that is not traceable to a line in them, and you must say
  in your final report that you ran without the app repo and which topics you dropped or
  softened because of it. Do not infer behavior, and do not guess to fill the gap.

## Step 4: compute the worked example

Every post has at least one worked example with real dollar figures, labeled "Example". Compute it with a short script or careful arithmetic and check it twice. Use round realistic numbers. Mirror the app's order of operations: off-the-top fees on gross, then the agent/broker split, then agent-only fees, with cap limits on the broker share. Do not present a franchise's cap or fee as current fact; use labeled examples ("a plan like 80/20 to a $16,000 cap").

## Step 5: author the images

At least two per post, in `public/blog/<post-slug>/`. The strategy doc section 9 has the full spec; the essentials:

- **Image one is always an authored SVG diagram** that actually explains the thing the post explains (a flow, a before-and-after, a labelled worked-example bar, a decision tree). `viewBox="0 0 1200 630" width="1200" height="630"`, `font-family="system-ui, -apple-system, 'Segoe UI', sans-serif"`. Palette: primary `#4f46e5`, dark primary `#4338ca`, accent `#7c3aed`, success `#10b981`, ink `#111827`, body `#374151`, tint `#eef2ff`, border `#e5e7eb`, surface `#f9fafb`. Light only. Labels are real `<text>` elements, `role="img"` plus an `aria-label` describing the whole picture, at most six labels (eight for a two-column list), text 28px or larger, no clip-art, no emoji, no gradients, no shadows, no dashes in any text. Check every attribute for stray whitespace.
- **Image two is a real screenshot** from `public/screenshots/` when the topic maps to a module (`dashboard.png`, `commission_plans.png`, `deal_entry.png`, `deals.png`, `agents.png`, `splitre-cap-reached-notification.png`, `splitre-agent-confirmation-email.png`, `splitre-deal-amendment-email.png`, `splitre-deal-amendment-history.png`, `splitre-import-deals-csv.png`, `splitre-deals-list-csv-export.png`, `splitre-deals-by-location.png`, `splitre-agent-cap-tracking-dashboard.png`). Reference it in place; do not copy it. Where none genuinely fits, author a second SVG. Never invent a screenshot.
- Filenames: 3 to 6 lowercase hyphenated words describing the image, not the post. Never `image-1`. Image directory name equals the post slug.

**Markdown is all you write.** The build adds `<figure>`, caption, real width and height and loading hints:

```markdown
![A $3,000 broker share with only $1,000 of cap room left](/blog/my-post-slug/cap-room-split-in-two.svg "The deal that crosses the cap is split in two, so the brokerage collects only what is left under it.")
```

`alt` is the first argument (one specific sentence under 125 characters, no "image of"); the caption is the third argument (adds something the body does not say). Image one goes directly after the opening paragraph, image two in the middle third, never adjacent, never right before the closing CTA.

## Step 6: write the post

Write each to `content/blog-queue/<slug>.mdx`. Nothing in that folder is visible on the site.

- **650 to 950 words** of body text.
- **The opening paragraph is a 50 to 70 word direct answer to the title's question.** No preamble, no question as the first sentence, **no links** in it.
- **Three or four H2s** phrased as questions a reader would type; each H2's first sentence answers it alone. Then `## Common questions` with two or three Q&As as `###` headings.
- One table at most.
- A closing paragraph with the single CTA linking `https://app.splitre.app/signup`, tied to what the post explained. "Your first 3 deals free" only where it fits.
- No `# H1` in the body.

### Internal links: 3 to 5, no more, published posts only

Link **up** to exactly one hub, **sideways** to one or two already-published siblings in the cluster, to the calculator once, and to one `/docs/<slug>` page (`ls content/docs`). Hubs: caps `real-estate-commission-cap-explained`; split math `how-to-calculate-real-estate-agent-commission`; accounting `quickbooks-online-real-estate-brokerage`; software `best-commission-split-software-for-brokerages`; teams `real-estate-team-shared-commission-cap`; co-agent `co-listing-commission-split`. Add `/features` or `/pricing` for cluster C.

Caps: no more than one link per roughly 150 words; never two in one sentence; never the same target twice; none in the opening paragraph; exactly one signup link; anchor text is the target's subject in natural words (never "click here", never a bare URL, never the exact primary keyword reused as anchor across posts). **Only link to posts that exist in `content/blog/` right now.** A queued sibling is a 404 until its day.

### Voice

`CONTENT_STYLE.md` plus the strategy doc section 8. In short: broker-to-broker, plain, a little dry. Short sentences, some longer. Contractions where natural. One concrete checkable specific per section. State a trade-off or something SplitRE does not do. Never: em or en dashes, emoji, the inflated vocabulary (delve, leverage, robust, seamless, streamline, unlock, elevate, harness, pivotal, crucial, vital, powerful, effortless and the rest of that list), the giveaway phrases ("In today's", "It's not just X, it's Y", "Let's dive in", "In conclusion", "At its core", "When it comes to", "Whether you're"), "Moreover" or "Furthermore" or "Additionally" opening a paragraph, three-item lists as the default rhythm.

### Frontmatter

```yaml
---
title: "Anniversary Cap vs Calendar-Year Cap: Which Should Your Brokerage Use?"
date: "2026-11-09"
excerpt: "140 to 160 characters, carries the primary keyword, gives a reason to click."
readTime: "4 min read"
keywords: ["primary keyword", "secondary", "secondary", "secondary"]
related: ["published-slug-1", "published-slug-2"]
publishAt: "2026-11-09T10:35"
cluster: "A. Commission mechanics"
reader: "Broker-owner"
primaryKeyword: "primary keyword"
---
```

Title 65 characters or fewer, primary keyword near the front. `related` is exactly two already-published slugs, chosen by topic. `readTime` is words divided by 200, rounded up. `cluster` starts with `A. `, `B. `, `C. ` or `D. ` using the names in the strategy doc. `reader` is `Broker-owner`, `Bookkeeper` or `Solo broker`. Set `date` to the same day as `publishAt`.

### Scheduling the five

Do not choose days yourself. Run:

```bash
node scripts/pick-publish-slots.mjs
```

It prints five `publishAt` values on five distinct days of the coming week, each with a different time. Assign them to the five posts in any order, but make sure two posts from the same cluster do not land on consecutive days if you can avoid it.

## Step 7: guardrails

These are enforced by the lint, but you are responsible for them first.

- **Never state a price.** No plan price, credit-pack price, annual-discount figure or per-deal cost. Link `/pricing`. Dollar figures inside worked commission examples are fine.
- "Your first 3 deals free" is the one promise, worded that way. Never "free trial", "14-day", any clock, or "no per-agent fees". Never "back office software".
- SplitRE **calculates and records**. It does not process payments, move money, hold trust funds, file taxes, or replace a compliance tool. QuickBooks is a **CSV export** with invoice and bill descriptions, never a sync or integration. Teams, shared caps and co-agent deals are on every plan.
- Not for franchise-managed brokerages. No tech stack, hosting or database names. No invented numbers, customers, brokerages, quotes or testimonials.
- Tax, legal, trust account, licensing: how it generally works, varies by state, confirm with a CPA or the state real estate commission. No state-by-state claims.
- Only describe features that appear in `HOW_IT_WORKS_splitRe.md`. If a topic touches something SplitRE does not do (agent billing, revenue share, stock awards, recurring desk-fee billing, trust accounting, payments), say so plainly.

## Step 8: check your work

```bash
cd "$(git rev-parse --show-toplevel)"
node scripts/blog-lint.mjs --queue
npm run build
ls out/blog/*.html | head -50   # no queued slug may have an .html page here
```

The lint must print `ok` for all five (warnings: fix the readTime ones). Fix and rerun. The build must pass **with the queue in place**, and none of the queued slugs may have a page in `out/blog/<slug>.html` or appear in `out/sitemap.xml` or `public/llms.txt` (grep to confirm). A bare `out/blog/<slug>/` folder holding only the post's images is expected: `public/` is copied as is. Then reread each post once as a person would. If it sounds like a press release, a generic definition page or a competitor's blog, rewrite it. If a post cannot be made good, delete its files and publish fewer than five; report why.

## Step 9: update the ledger and commit the queue

1. In `docs/blog/TOPIC_BACKLOG.md`, set each chosen row's status to `queued` (exactly `| queued |`, the publisher matches on it) and make sure the backticked slug in the row equals the filename.
2. Commit the queue, images, ledger and any refreshes. **Do not move anything into `content/blog/`**: the publisher does that, one post at a time, on each post's own day.

```bash
git add content/blog-queue public/blog docs/blog
git add content/blog SEO.md          # only if you did refreshes
git commit -m "content(blog): queue five posts for the week of <date>

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
git push origin main
```

Pushing the queue is safe: those files are invisible to the build, and they stay editable until their publish day. Never `git add -A`.

3. Report in a few lines: the five titles with their publish day and time, any refreshes made, any rows skipped and why, and how many `planned` rows remain.

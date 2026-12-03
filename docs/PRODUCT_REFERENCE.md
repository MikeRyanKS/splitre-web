# SplitRE Product Reference (marketing-safe mirror)

**Source:** `docs/HOW_IT_WORKS_splitRe.md` in the app repo `MikeRyanKS/splitre` (private),
at commit `548dac0`, 2026-12-02.
**Mirrored:** 2026-12-03. **Re-verify at least every 60 days** — `npm run check:product-ref`.

## What this file is, and what it is not

This is a **subset** of the app repo's product doc, mirrored here so that a blog-writing run
which has only this repository still has accurate product truth. The app repo is private; a
cloud run cloned from `splitre-web` alone cannot read it.

It is **mechanism only** — how the product behaves. It carries no internal engineering
detail, so do not expect it to answer implementation questions. Read the source doc in the
app repo for those.

**Three rules, in this order:**

1. **`MARKETING_FACTS.md` wins over this file for anything said in public.** It is the only
   list of claims marketing may make. If this file and `MARKETING_FACTS.md` disagree about a
   claim, wording, the offer or a price, `MARKETING_FACTS.md` is right and this file is stale.
2. **Never quote this file verbatim as copy.** Same rule the source doc carries. It describes
   behaviour for your understanding; it is not approved marketing language.
3. **Prices are not in this file at all.** `lib/pricing.ts` is the source of truth, and
   `MARKETING_FACTS.md` governs how prices may be described. Link to `/pricing` instead.

**Deliberately excluded from this mirror** (it lives in a public repository): the admin
console and its internal metrics, the campaign-attribution and analytics design, payment
processor implementation detail, internal file paths, database column and function names, and
the dated internal defect notes the source doc keeps for engineering history. None of it is
needed to write an accurate post, and some of it should not be public.

---

## The problem

When a deal closes, the title company sends the full commission to the broker, never directly
to the agent. The broker then has to work out what comes off the top, what the brokerage
keeps, what the agent receives, and whether the agent has hit their annual cap.

Most small brokerages do this in a spreadsheet: enter the sale price, look up the split, check
last month's running total, do the arithmetic by hand. That is 15 to 30 minutes per deal, so a
brokerage closing ten deals a month spends two to five hours on it. It is error-prone, it does
not scale, and the knowledge leaves when the bookkeeper does.

## Who it is for

Independent US real estate brokerages with 5 to 50 agents — past spreadsheets, short of
enterprise back-office software. Also freelance bookkeepers who keep the books for several
small brokerages at once.

SplitRE does **not** target franchise-managed brokerages, does **not** replace document
compliance tools (SkySlope, Dotloop), and does **not** process payments. It calculates and
records.

## The core workflow

**1. Enter the deal.** Property address, sale price, commission percentage, and the agent from
a searchable dropdown (filter by name or commission plan). GCI is calculated automatically:
a $500,000 sale at 3% is $15,000 GCI. An optional Notes field records anything else about the
deal, and notes persist through drafts, confirmation and amendments.

The form rejects values that are almost certainly typos and says so under the field rather
than failing later: a commission outside 0–100%, an implausibly large sale price, a closing
date more than ten years back or more than a year ahead. Save and Confirm stay disabled until
they are fixed, and the server enforces the same limits.

**2. Review the live preview.** A line-by-line breakdown appears immediately — franchise
royalty, splittable amount, broker cut, agent gross, E&O, transaction fee, agent net payout —
every figure derived from that agent's commission plan, with the cap progress bar updating in
real time.

**3. Confirm.** The breakdown is locked, the deal is recorded permanently, the broker gets a
copy and the agent gets their commission statement — unless deal emails are switched off for
that agent or brokerage-wide. A line under the button says whether the agent will be emailed.
Emailing is a setting, not part of the action, so say the product **can** email the agent
rather than that it always does.

## Cap tracking

A cap is the maximum the brokerage collects from an agent in a year. Once the cumulative
broker cut reaches it, the brokerage stops taking a percentage for the rest of the year and
the agent keeps 100% on every deal after that. Capped agents still owe flat per-transaction
fees.

Every confirmed deal adds to the running total. On a deal that straddles the cap boundary the
brokerage takes **only what is left of the cap**, then the agent switches to 100% (or a flat
post-cap fee) automatically.

**Which year a deal counts against.** Each deal has a **closing date**, set by the broker and
separate from when it was confirmed. The closing date decides the cap year. This matters
because a broker catching up on drafts in January may be confirming deals that closed in
December, which should count against the old year.

**Calendar or anniversary year.** Caps reset on 1 January by default. Brokerages following
franchise brands that reset on each agent's joining anniversary can switch to that, per agent
and per team. Agents with no anniversary date keep resetting on 1 January.

**One known limitation.** Plans with a "first N deals" rule count deals in the order they are
*confirmed*, not the order they *closed*. Confirming a backdated deal out of order does not
retroactively recalculate which deals should have counted. This is deliberate: reopening
already-paid-out breakdowns would be riskier than the inconsistency. It only affects agents on
that specific rule type, and only when deals are confirmed well out of order.

**A deal can never put an agent in debt.** On a very small sale price, or one stacked with
several fees, flat per-transaction fees could mathematically exceed the agent's share. That
has no real-world equivalent, so SplitRE refuses to confirm any deal or amendment that would
leave the agent with a negative payout. Checked live in the preview and enforced again on the
server.

## Commission plans

A plan is a named template describing how deals are calculated for a group of agents —
franchise fee percentage, split ratio, annual cap, E&O, transaction fee and any other
deductions, applied in sequence. Industry-standard defaults are pre-filled so most brokers
change only two or three numbers.

**Franchise fee with a referral.** By default each off-the-top percentage fee (franchise
royalty, outside referral, relocation fee) is calculated on the **gross commission**,
independently of the others, which matches how most franchise royalties work. A brokerage that
instead calculates the royalty on what is left after the referral can switch that setting. It
only changes deals that stack a referral with a franchise fee.

**What agent-only percentage fees are a percentage of.** E&O in percentage mode and the
mentor/training fee come out *after* the split, so they are a percentage of the **agent's own
share**, not the full commission. A 2% E&O on a $10,500 agent share is $210. Each such fee is
calculated against the agent's share at that stage, not against a balance already reduced by
earlier fees.

**Splitting the brokerage share between companies.** Some brokerages split their cut with a
partner company, each with its own cap. Companies are listed in payment order, each taking a
fixed amount per deal, a percentage of the broker share, or the remainder, with its own annual
cap; each stops collecting once its own cap is reached. By default the agent keeps a capped
company's share, or it can pass to the next company. One company is marked as the brokerage
itself, and only its share counts as brokerage revenue — the others are treated as
pass-through, like a franchise royalty, and are excluded from Broker Revenue and from the
export's Broker Net, which instead gains a per-company column. Progress bars show per company
plus a combined bar for the plan; the combined figure counts only what was actually kept.

**Fees with their own cap, or paid to someone else.** Any fee can name who it is paid to and
stop after a yearly amount — a 6% royalty that stops at $3,000, an E&O fee that stops at $750
a year. The transaction fee and custom deductions can be a percentage of the sale price
instead of a flat amount.

**Graduated splits.** A plan can raise the agent's share as they produce: 70/30 until $50,000
GCI this year, then 80/20, then 90/10 from $100,000. Tiers can key off GCI so far this cap
year, sales volume, what the brokerage has collected, or closed-deal count, and they reset with
the cap year. A deal crossing a threshold is split across both tiers by default, or the tier in
effect at the start can apply to all of it.

**Post-cap fees that drop.** A post-cap transaction fee can fall after a set amount has been
paid.

**Deal types.** A plan can offer types the broker picks per deal — a company lead at 50/50, a
rental at a flat brokerage fee. A type can be marked as not counting toward the cap, so a
capped agent still pays on company-generated leads without moving their cap progress. Deal
types are not available on a deal split between agents, because those agents may be on
different plans.

**Building and checking a plan.** Templates are offered (split then 100% after a cap, tiered
split, or blank) and open an unsaved draft, so nothing exists until saved. A plan needs a name,
and an annual cap needs an amount — it starts empty, because a $0 cap would make every agent
100% from the first deal. While editing, a plain-English "What this plan does" box restates the
plan, and "Try a deal" runs a sample through it: an early deal, the deal that reaches the cap,
and one after it.

**Defaults and overrides.** One plan can be the default, assigned automatically to new agents
however they are added. A single agent with a different split can have it set as an override on
their own profile rather than needing a whole new plan.

**Plan changes only affect deals going forward.** Every already-confirmed deal keeps the exact
breakdown it was recorded with, whether entered live, amended or imported. Editing a plan never
rewrites a closed deal; it changes only new deals and unconfirmed drafts.

## Agent management

Agents are managed from the Agents page, which has a search field and a confirmed-deals count
column. Each agent has one drawer covering everything: status and active toggle, live cap
progress, plan assignment and per-agent overrides, a deal-emails checkbox, a cap opening
balance, a downloadable annual earnings statement, amounts already paid this cap year against
independently capped items, the anniversary date where anniversary caps are used, profile
fields, and delete. There are no separate pages for cap setup or profile editing.

Bulk changes work from row checkboxes with a toolbar: activate, deactivate, or reassign to a
different plan. Bulk activate still respects the plan's active-agent limit.

**Deactivating an agent never touches their past deals.** Every existing deal keeps its agent
and its full breakdown and stays visible in reports and exports. What deactivation prevents is
new activity: the agent cannot be selected for a new deal, and their existing deals become
read-only until they are reactivated.

**Active agent limits by tier.** Boutique allows 10 active agents, Independent 30, and
Brokerage is unlimited. Limits are checked when adding an agent and enforced after a CSV
import, and are **not enforced at all while an account is on free deals**, so a broker can
load their whole roster before paying. When a limit is reached the broker is prompted to
upgrade or deactivate someone. A bulk import that would exceed the limit deactivates the
newest agents, keeping the oldest active.

## Importing agents from CSV

Upload a CSV (a template is downloadable), map columns (headers are auto-matched), preview,
import. The preview marks each row: skipped where the email already exists in the brokerage or
appears twice in the file, since email is the unique identifier; a warning where the same full
name exists under a different email, which still imports because names are not unique; ready
otherwise. Import assigns the default plan and enforces plan limits immediately after.

An "already paid toward cap this year, before SplitRE" column carries forward cap progress for
agents who closed deals before the migration.

## Importing deals from CSV

Same shape — upload, map, preview, import — with a template whose headers match what the app
shows, sample rows, and an explicit closing-date format.

**Agent matching is deliberately strict**, because a wrong match silently attaches a deal, cap
progress and a payout to the wrong person. The order is: exact email match, then exact name
match ignoring case and spacing, then auto-create if an email was supplied. **There is no
partial-name matching.** Where a row names a real person but cannot be tied to one agent with
confidence — two active agents sharing a name, a name whose agent has a different email, an
email belonging to a deactivated agent — the preview asks the broker to choose rather than
guessing. Only active agents are matched.

**Numbers and dates are read just as carefully.** A price or percentage that cannot be read
with confidence is flagged rather than turned into a wrong number. Recognised forms include
`$450,000`, `450,000.50`, `(1,500.00)` as negative, `3.5%`, `3,5%` and European
`1.250.000,50`. A closing year outside 1990 to next year is flagged, though older history is
allowed on import, unlike a live deal. Text dates keep the calendar day in every time zone.
Rows with errors are skipped and the rest import, with failures listed by reason and
downloadable as a CSV in the template's own format for fixing and re-importing.

**Status on import.** An optional status column lands a row as draft, confirmed or voided;
blank or unrecognised defaults to draft. Confirmed and voided rows must carry a closing date.
Importing as confirmed records the deal directly and does **not** run the normal confirm flow,
so no emails are sent. Drafts still need confirming individually for that. A row imported as
confirmed gets the same negative-payout check as a live confirm, and lands as a draft with an
explanation if it would fail it.

**Imported confirmed deals are locked in** exactly like ones closed in the app: the breakdown
is calculated and frozen on import, so it counts toward cap progress correctly and a later plan
change will not move it.

## Adding agents mid-year: cap migration

The cap opening balance records what the brokerage has already collected from an agent this
cap year, for someone who joined mid-year or migrated from another system. It can also be
zeroed in one click. A balance counts toward **one cap year only** — the one it was entered in,
which the drawer names. It is stored separately from deal-generated history so it can be
audited or corrected without touching the deal record, and the agent's progress bar reflects
the combined total.

## Teams: one shared cap

A team gives several agents a single combined annual cap instead of one each. Commissions from
any member draw down the same pool, and every member flips to 100% at the same moment, once the
pool reaches the team's cap — a two-agent team on a $24,000 shared cap is done paying a split
once $24,000 has been collected between them, whoever generated it.

Creating a team takes a name, the shared cap, and an optional opening balance. Members are
added from the agent list.

**A team lead is optional.** Left blank, the team is a pure shared-cap pool and nothing else
about each member's calculation changes. With a lead and a percentage, the lead earns that
percentage of each member's team deal; a lead never pays a split to themselves. The broker can
switch the lead's split off for an individual deal — a member's own sphere-of-influence deal —
and it still draws the shared cap. Whether the lead's cut comes out of the member's share or
the full commission is a team setting: the member takes home the same either way, and the
choice only changes whether the brokerage's cut is reduced by it.

**While an agent is on a team** their individual cap and opening balance are set aside. On
leaving, the broker chooses where individual tracking resumes: from zero, from what they
personally contributed to the pool this year, or a custom figure.

**Disbanding a team** that has closed deals is non-destructive — members return to individual
caps and every closed deal and report stays exactly as it is. A team that never had a deal is
simply removed.

## Co-agent deals

Co-listing, mentor/mentee splits, or an in-house deal where both sides work at the brokerage.
Adding another agent turns the deal into a co-agent deal, each with a GCI share percentage
(the primary's fills in as the remainder), up to six agents.

It stays **one deal** — one GCI, one deal number, one closing date, one row on the Deals list.
What changes is the split:

1. **Whole-deal adjustments come off the top once** — a bonus, an outside referral, a
   relocation fee or an ad-hoc deduction applies to the full deal before anything is split.
   A single-agent deal can instead record a bonus paid straight to the agent by someone else or
   by the brokerage, which is added to the agent's net only, never split and never counted
   against the cap.
2. **Each agent's share then runs through their own plan and their own cap** — their split,
   their fees, their cap limit, or their team's shared pool. One agent capping on the deal does
   not change what the others take home.
3. **An agent on a team with a lead still pays that lead** from their share, as on a solo deal.
   A lead who is themselves a co-agent just counts their own share as production.

The confirmation email, and any later amendment or void email, goes to the broker and **every**
agent on the deal, each showing the full breakdown for everyone. Co-agents can always
back-calculate each other's take-home, so SplitRE does not pretend the numbers are private.

## Accounting export

From the Deals page the broker selects any number of confirmed deals and exports a
QuickBooks-ready CSV containing: close date; property address, city, state, zip; agent; sale
price and commission %; **GCI**, to record as an invoice; **Agent Net**, to record as a bill;
**Broker Net**, the broker's split plus brokerage fees such as E&O, transaction and desk —
pass-through costs like an outside referral or franchise royalty are excluded, so on a deal
that has them Broker Net is **not** simply GCI minus Agent Net; pre-formatted QBO memo lines;
a **Share %** column, blank on a solo deal, with **one row per agent** on a co-agent deal
carrying that agent's share, personal GCI, net payout and brokerage cut; and a per-company
"paid to" column wherever a deal passed money through to another company, those amounts being
outside Broker Net.

This covers the bookkeeping need for most brokerages — a clean export a bookkeeper can work
from in any accounting system, with no live integration and no access to SplitRE. Note for
copy: this is a **CSV export**, not a live QuickBooks sync.

Every confirmed deal also produces a **PDF annual earnings summary** per agent: their deals
for the year with GCI, broker cut, agent net and cap progress, a co-agent deal showing as their
share. Informational only, not an IRS filing.

## Dashboard

The home screen after login shows GCI this month, total confirmed deals all time, broker
revenue year to date, a draft-deals count, and cap progress bars for every agent with an active
cap. All figures count every deal carrying a confirmed commission, CSV imports included, not
only deals confirmed in the app.

Broker revenue links to a **Broker Revenue** report breaking the figure down per agent with cap
status. A sibling **Agent Cap Report** lists every confirmed deal per agent and cap year with
what counted toward the cap, the running total and what is left, and downloads as CSV.

A welcome guide (create a plan, add agents, enter deals) shows on new accounts and disappears
once the first deal of any status exists.

## Deals list

50 deals per page, filtered by closing-date range, agent and status. The status filter defaults
to **Active Deals** — confirmed plus draft, everything except voided — with All, Confirmed,
Drafts and Voided as explicit choices. The export button is always visible.

Every confirmed or voided deal has its own **deal number**, sequential within the brokerage and
sortable in its own column. It is assigned when the deal is confirmed, so a draft has none, and
it stays with the deal through any amendment, since an amendment is the same deal revised. It
appears in the drawer, on the share page and in every deal email's subject, so a deal can be
referenced unambiguously even where the address alone would not be — the same property can
legitimately close more than once over the years.

Each row can email the agent a full breakdown (handled server-side, with a brief confirmation
state) or open the deal's print-optimised share page, which renders the **same full itemised
breakdown** the agent receives by email rather than a stripped-down summary, and saves to PDF
under a filename naming the deal's address and agent.

**A confirmed or voided deal is never deleted — only a draft can be.** Confirmed and voided
deals are financial records someone may need later, so the model is "void, never erase":
voiding keeps the row and freezes its breakdown, and amending links the old version to the new
rather than overwriting it. A draft is not a real transaction, so it can be genuinely deleted,
and that boundary is enforced by the database rather than by hiding a button.

**Voiding** happens inside the deal drawer. Voiding a confirmed deal always emails both broker
and agent — unconditional, not a preference, because it changes a financial record someone
downstream may be relying on.

**Amending** also happens in the drawer. Saving changes to a confirmed deal voids the original
and creates a new linked deal, with the amendment chain tracked. The **audit history records
exactly what changed**, each edited field as a before and after, along with the resulting agent
net and cap. The amendment email leads with a plain-language summary so the agent is not left
comparing two statements. Negative amounts everywhere use a leading minus sign, not accounting
parentheses.

**Bulk actions** from row checkboxes: export to QuickBooks CSV, enabled only when every selected
deal is confirmed; and a direct, email-free status change between confirmed and voided, for
correcting mistakes in bulk. Draft is deliberately not an option, because bouncing a confirmed
deal back through draft would make it freely re-editable and break the guarantee that confirmed
deals never change. Switching a selection to confirmed freezes those breakdowns and assigns
deal numbers, and skips any deal whose deductions would leave the agent negative, saying which
and why. Bulk actions never email agents, and the interface says so. There is no bulk email
action, since confirmation already emails the agent and the per-row icon covers a resend.

## Free demo calculator

At `splitre.app/real-estate-commission-split-calculator` — the marketing site, separate from
the app — anyone can run a real commission calculation with no signup and no credit card: sale
price, split, cap, franchise fee, E&O and transaction fees. It is the same arithmetic the app
uses, and the on-screen receipt is styled to match a real confirmed deal's PDF. An optional
"split between agents" section mirrors a co-agent deal, adding up to five more agents with a
GCI share each and regrouping the receipt per agent. It deliberately leaves out teams and
shared caps, which need roster context the demo does not have.

The calculation never touches a server. The only gate is getting the result out: downloading
the PDF or emailing it asks for a first name and email — a lead magnet, not an account — and
both are limited per email address, resetting after six months. The limit appears only after
someone has built a deal and wants their PDF, never as an upfront interruption.

**Do not confuse the two "3 free" mechanisms.** The signup offer is three free *confirmed
deals* in the real app. The calculator limit is three *PDFs* per email address per six months
on the public calculator. They share no counter and no rules, and using up one has no effect on
the other. `MARKETING_FACTS.md` governs the public wording for both; follow it exactly.

## The offer and billing

`MARKETING_FACTS.md` is authoritative for every claim in this section, including all wording.
What follows is mechanism only, to keep posts accurate.

**The first three deals are free**, with no credit card and **no time limit**. The allowance is
counted in deals, not days. There is no 14-day trial and has not been since 2026-10-05; "free
trial" and "14-day trial" are wrong.

*Why deals and not days.* SplitRE is a point-of-need tool — a broker only needs it when a deal
closes, and closings arrive when they arrive. A clock reliably ran out before the next real
closing did, so genuinely interested brokers never saw the product do the one thing it exists
to do. Gating on deals used lets the allowance wait for the moment the product can prove
itself.

*What uses one.* Confirming a deal. Saving a draft does not, so a broker can build and preview
freely. Voiding does not give one back. Amending an already-confirmed deal does not use
another, because it is the same deal. A co-agent deal counts as one.

*It is the whole product.* Nothing is crippled or watermarked — agent emails, PDFs, share
links, cap tracking, the QuickBooks CSV export, co-agent deals, teams and amendments all work
as they do on a paid plan, and agent limits are not enforced on a free account.

*No clock anywhere.* No "days left" banners and no trial-ending emails. A free account persists
until its deals are used, subject only to the long inactivity rule below.

**At the paywall**, which appears when a broker tries to confirm a fourth deal and not before,
they can still build that deal and see the full breakdown; only the confirm is held back. The
draft is saved before checkout. **Nothing is deleted or reset** — agents, plans and every
confirmed deal stay exactly as they are and the account stays fully readable. An account that
simply stops there is not locked and not on a countdown.

**Agreeing to terms** is an explicit checkbox before an account is created or checkout starts.

**Plans.** Three paid tiers, each billable monthly or annually. Annual saves money, but the
percentage **differs by tier**, so "save up to 17%" is true and a flat "save 17%" is not. The
pricing page opens on its annual view, so the first figures a visitor sees are annual prices
divided by twelve — those are not month-to-month prices. Never quote a price from this file;
read `lib/pricing.ts` and follow `MARKETING_FACTS.md`.

**Pay as you go** is an alternative to a plan, chosen at signup or later, for a brokerage
closing too few deals a year for a monthly plan. There is no recurring fee: the broker buys a
pack of **non-expiring** deal credits and spends one per confirmed deal. Everything else is
identical — same three free deals, same full feature set. Free deals are always spent first, so
buying a pack early never consumes paid credits while a free one is unused. Running out blocks
only confirming a new deal; everything entered stays visible. Voiding does not refund a credit,
because the credit paid for recording and calculating that deal. A broker can switch between a
plan and pay as you go at any time, keeping any unused credits.

**Inactivity.** An account with no paid plan that is genuinely inactive for two years — no
deals, no purchases, no unused credits — gets two warning emails, then a 30-day
read-only window before deletion. Never while a credit balance remains, since that is money
already paid. This covers free accounts, and since the clock was removed it is the only thing
that ever closes an account nobody has paid for.

**Upgrades take effect immediately**, charging only the prorated difference for the days left in
the period, with an itemised breakdown so the amount charged today is never a mystery.
**Downgrades are scheduled for the end of the current period** — the broker keeps what they
paid for — and show as a pending change they can cancel. If the lower tier allows fewer agents
than are active, the newest are auto-locked when it takes effect, with advance warning.

**Auto-renewal** is a toggle. Off means the subscription runs to the end of the period and then
ends, with no further charges and refund eligibility intact; back on before it ends resumes it
with no interruption. At the end of that period the account becomes locked: the broker can log
in to export their data and resubscribe, everything else read-only. That lock carries a 30-day
retention timer — data is kept 30 calendar days, then permanently deleted, with the exact date
emailed when the lock happens and again as it approaches. Resubscribing before then restores
everything.

**Refunds** are available within 7 days of a payment for a broker who has turned off
auto-renewal or been cancelled, by request with a reason, and are **always issued by hand**,
never automatically. Once issued, the account resets to a free, fully self-serve state rather
than the 30-day locked state, and everything already built is untouched. Credit packs are
refundable for 7 days from purchase and only while no deal has been confirmed on the account
since that purchase — the condition is "has anything been spent since", because credits are
interchangeable. There are no partial refunds. Outside the window an unused balance is not
refundable but is not lost either: credits never expire. Quote `/refund-policy` for conditions,
not a paraphrase.

**When a payment fails** there is a defined sequence rather than an immediate cut-off: a
payment-issue notice while retries run, a final notice with a lock date, a lock after a short
grace period, then deletion 30 days after the lock if payment is never restored. The broker can
restore access at any point before deletion and can always export their data.

**Lifecycle emails** are SplitRE's own, tuned to inform without spamming: subscription started,
plan changes, a receipt on each renewal, an annual renewal heads-up about a month out,
auto-renewal confirmations, card-expiring reminders, the payment-failure sequence and a
subscription-ended notice. Monthly plans deliberately get no pre-renewal reminder, only a
receipt. Pay as you go has its own small set. There are no trial-ending reminders, because
there is no end date.

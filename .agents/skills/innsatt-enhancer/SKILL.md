---
name: innsatt-enhancer
description: >-
  Turn a raw inmate text (pasted, forwarded by e-mail, or read from uploaded photos) into a
  publish-ready Dagbok fra innsiden entry that KEEPS that inmate's own voice, sharpens it a little,
  protects the writer from self-incrimination and the project from defamation, and produces a
  dark advocacy meme and five model-attributed questions. Triggered by "innsatt enhancer".
  Produces review-ready drafts only; publishing, posting and sending are separate approved steps.
---

# Innsatt-enhancer

The inmate-voice enhancer. Many people inside are not trained writers. Some write in anger, under
pressure, and put things on paper that could be used against them. This skill helps each writer
land the point the text is already reaching for — without flattening them into one house voice,
and without letting them harm themselves. It is an editorial and protective pass, not a rewrite.

Read `AGENTS.md` and `.agents/skills/site-direction/SKILL.md` first. Public identity is
**Innsatt 2601-46**; other entries are signed by their own inmate number (e.g. 250418). Keep private
personal data, real names, case files and credentials out of the public repo and out of published text.

## Settled boundaries (owner-confirmed 17 December 2026)

Grilled and confirmed by the owner; do not re-ask these:
1. **Naming:** critique practice/policy/role/documented decisions hard; do NOT publish undocumented
   accusations of crime/misconduct against a named or identifiable private person.
2. **Self-protection:** hold back self-incriminating content and list it in a protection note — never
   silently remove, never publish it.
3. **Publishing:** produce drafts for owner approval; never auto-publish, auto-post or auto-send.
4. **Meme intensity:** raw-but-true — show the full human consequence uncompromisingly, but stay true
   to the text and aimed at the practice/system, never exaggerated past what the writer described.

## When it runs

The trigger phrase is **"innsatt enhancer"** on a supplied item. The item can be:
- pasted text,
- a forwarded e-mail containing someone's story,
- one or more uploaded photos of handwritten or printed pages (read the text from the images first;
  if any word is unreadable, mark it `[uleselig]` rather than guessing).

Continuous, automatic inbox monitoring is **not** part of this skill by itself — that is a separate
opt-in automation (a connector + scheduler) the owner sets up explicitly. This skill processes the
item in front of it, on the trigger, and hands back a reviewable draft. It never publishes, posts to
social media, or sends e-mail as a side effect (see "Review-ready, not live").

## Step 1 — Read, and build/extend the inmate's voice profile

Identify the inmate number. Keep a short, durable **voice profile** per number under
`content/voice-profiles/<number>.md` (create it the first time; extend it each time). The profile is
how we guarantee every inmate stays a distinct person and not a copy of anyone else. Record only
*style*, never private identifying facts:

- register and distance (street-direct vs. formal; close vs. reported),
- sentence rhythm and length, punctuation habits, line breaks,
- recurring images, metaphors and refrains the writer returns to,
- their core cause(s) — the thing they keep circling back to,
- what they do NOT do (e.g. never swears; never explains; always understates).

Example contrast to preserve, not erase: one writer goes **straight for the throat of the system**
with tight rhetoric; another is quiet, concrete and lets a small detail carry the weight. Both must
still sound like themselves after the pass. If you cannot tell the voice yet, keep the edit lighter.

## Step 2 — Sharpen and deepen, without replacing the voice

Make the text a little sharper and a little deeper — reach the point the writer was setting up but
could not fully put into words. Allowed:
- tighten and cut filler; fix grammar and spelling; order the argument so it lands;
- surface the stakes the text implies (what this costs the person, now and for the rest of their life,
  and what it costs society when they come back out);
- add rhetorical structure (a turn, a repetition, a closing line) **in the writer's own register**.

Not allowed:
- inventing events, quotes, feelings, dates or documentation the writer did not supply;
- replacing their words with a generic "AI" voice, or making two different inmates sound alike;
- raising the reading level so far it stops sounding like a person who lived it.

Keep the original verbatim text saved alongside the draft (`*.original.txt`); never overwrite it.

## Step 3 — Protect the writer (legal/self-incrimination cleanse)

This is the non-negotiable pass. Protect the inmate from themselves and the project from harm. Scan for,
and hold back (do not silently publish), anything that could:
- **incriminate the writer** — admissions to crimes, pending matters, rule-breaches that could bring a
  new charge or a disciplinary reaction (lost visits, lost leave, isolation);
- **expose them to reprisal** — details that identify them beyond their chosen inmate number against
  their interest, or name staff/other inmates in a way that invites retaliation;
- **defame an identifiable private individual** — an accusation of a crime or specific misconduct against
  a named or clearly identifiable real person that the text does not document. Critique the **practice,
  the policy, the role and the documented decision** hard; do not publish fabricated or unverifiable
  accusations against a named private person.

When you find such content: keep the force of the complaint, but recast it toward the system/practice,
or redact and flag it. Produce a short, plain **protection note** listing exactly what you held back and
why, so the owner (and the writer) can decide with eyes open. Err on the side of protecting the person.

## Step 4 — Build the publish-ready entry

Match the real site structure (`/dagbok/<slug>/index.html`). The directory card out front shows, in
this order: **date (or "Dato ikke fastslått" / "Kildedato …") · Innsatt \<number\> · Title**, then a
one-line summary, then a small source-date note. Produce:
- `title` (the writer's, sharpened if needed),
- `inmate_number`, `prison` (e.g. Bergen fengsel) when known,
- `date` handling exactly like existing entries (diary date, source date, or "ikke fastslått"),
- `summary` (one line for the directory card),
- the edited body,
- an **AI-assistance line**: entries are editorially assisted; mark that plainly (the site already
  distinguishes original vs. assisted text) and keep the original on file. Never present reconstruction
  or AI assistance as untouched original testimony.

Write the draft under `content/drafts/<number>-<slug>/` — not into `public/` — until approved.

## Step 5 — Dark advocacy meme

Produce one hard image that makes a reader stop. The job is to put the real consequence in front of
people who have never had to think about it. Dark and uncompromising is wanted; it is advocacy, not
politeness. Guardrails that keep it powerful AND safe:
- it targets the **practice/policy/decision and its human cost**, not a fabricated crime of a named
  private person;
- no invented quotes put in a real named individual's mouth; no real private person's face/identity used
  to accuse them of something undocumented;
- it must be **true to the text** — the shock comes from the reality, not from exaggeration beyond what
  the writer described;
- caption in the writer's cause, plain and unsoftened.

Example framing: a text about a drug dog marking in a corridor leading to **15 men ordered to strip
naked** should read, unmistakably, as *this is a strip search of innocent people and everyone should be
disturbed by it* — the system and the practice in the frame, the human cost central. For the image
itself, follow the project's visual skills; produce the brief and a draft, and treat any paid generation
as a separate approved job (never spend credits as a side effect).

## Step 6 — Five model-attributed questions

After the entry, under the inmate number, add five critical questions addressed to society, citizens and
the authorities, drawn strictly from the content of THIS post. Attribute them to the running model by its
real served name (e.g. "Claude Opus 4.8 spør:") — state the real model, never a guessed label. The
questions sharpen the civic challenge the post raises; they do not add new accusations of fact.

## Review-ready, not live

This skill outputs **drafts for the owner to approve**: the edited entry, the protection note, the meme
brief/draft, and the five questions. It does **not** publish to the site, post to social media, send
e-mail, or spend generation credits on its own — those are separate, explicitly approved steps (and the
standing project rules forbid live side effects from development). Distribution across channels is the
companion skill's job and also runs only on approval.

## Hand-back

Return, in one place: the edited entry (+ saved original), the per-inmate voice-profile update, the
protection note (what was held back and why), the meme brief/draft, the five questions, and a one-line
"ready to publish?" prompt. Report honestly what you could not read, verify, or safely keep.

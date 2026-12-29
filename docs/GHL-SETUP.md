# Connecting the website to GoHighLevel (GHL)

What this gives Sarah, automatically for every lead:

- **Every form** (Tool Finder, contact, Let's Talk, consultation booking, guides, templates, partnerships, newsletter) creates or
  updates a **GHL contact**, tagged by where it came from. Returning visitors are matched by email: no duplicates, and
  existing tags are kept.
- **Tool Finder leads** also get: every answer and the top 3 recommendations in custom fields, a **note** with the full
  assessment, an **opportunity** in a "Tool Finder" pipeline, a **follow-up task** for Sarah, and a **results email** sent from
  GHL, so the lead's reply lands in GHL Conversations.
- **Partnership applications** also get an automatic reply ("thank you for applying, someone from our team will respond
  within 48 hours") and a follow-up task for Sarah with the chosen track.
- **Newsletter**: a confirmation email (double opt-in, required in Germany); only people who click it are tagged
  `newsletter-confirmed`.
- Emails to leads are sent from **info@scaliify.com**. `access@scaliify.com` is private (logins) and is never used as a sender.
- If GHL is ever unreachable, the lead is still emailed to the team inbox, so nothing is lost.

You do steps 1–6 once in GHL (about 20 minutes), then step 7 on your computer. Nothing changes on the live site until we
test locally and you approve the push.

---

## Step 1 — Open the right account
1. Log in at **app.gohighlevel.com**.
2. Top-left, click the **account switcher** (the name under the logo) and choose the **Scaliify sub-account** (not the
   agency view). You are in the right place when the left menu shows *Dashboard, Conversations, Calendars, Contacts,
   Opportunities…*

## Step 2 — Copy the Location ID
1. Look at the address bar. It looks like `https://app.gohighlevel.com/v2/location/`**`AbC123xYz…`**`/dashboard`.
2. The part after `/location/` and before the next `/` is the **Location ID**. Copy it.
   (Also shown under **Settings → Business Profile**, at the top, next to a copy icon.)

## Step 3 — Create the Private Integration token
1. Bottom-left, click **Settings** (gear icon).
2. In the settings menu, click **Private Integrations**.
   - Not there? Go to **Settings → Labs** (or the agency view → Settings → Labs), switch **Private Integrations** on,
     refresh, and look again. If you cannot see Labs, ask the agency owner to give you admin rights.
3. Click **Create new Integration**.
4. Name: `Scaliify website`. Description: `Website forms and Tool Finder → contacts, notes, tasks, emails`. Click **Next**.
5. Tick exactly these scopes (use the search box in the scope list):

   | Scope | Why |
   |---|---|
   | `contacts.readonly` | find a returning lead by email |
   | `contacts.write` | create/update contacts, add tags, create Sarah's follow-up task |
   | `notes.write` | attach the full Tool Finder assessment as a note |
   | `conversations/message.write` | send the results, partner-reply and newsletter-confirmation emails from GHL |
   | `locations/customFields.readonly` | the setup script checks which fields exist |
   | `locations/customFields.write` | the setup script creates the Tool Finder fields |
   | `opportunities.readonly` | the setup script lists your pipelines |
   | `opportunities.write` | put each Tool Finder lead into the pipeline |
   | `users.readonly` | the setup script finds Sarah's user, to assign her tasks |
   | `locations.readonly` | the setup script checks the token works for this sub-account |

6. Click **Create**. A token starting with `pit-` appears. **Copy it now** — GHL shows it only once. If you lose it,
   create a new one.
7. Do not paste the token into chat, email or a document. It goes only into the file in step 7 (and later into Vercel).

## Step 4 — Check that GHL can send emails
1. **Settings → Email Services** (some accounts: **Settings → Email → Email Services**).
2. There should be a sending domain (for example `mail.scaliify.com`) with status **Verified**.
   - If there is none, click **Add domain**, enter a subdomain such as `mail.scaliify.com`, and add the DNS records it
     shows at your domain provider. Verification can take up to a few hours. The rest of the setup works without it; only
     the results and confirmation emails wait for it.
3. Note the address the emails should come from, e.g. `sarah@scaliify.com` or `hello@mail.scaliify.com`.

## Step 5 — Create the Tool Finder pipeline
1. Left menu → **Opportunities** → **Pipelines** tab → **Create new pipeline**.
2. Name: `Tool Finder leads`. Stages (in this order): `New lead`, `Contacted`, `Demo booked`, `Won`, `Lost`. **Save**.

## Step 6 — Sarah's user and booking link
1. **Settings → My Staff** (or **Team**): check that Sarah has a user, and note the email address she logs in with.
2. Left menu → **Calendars** → find Sarah's consultation calendar → **⋯** or the share icon → **Copy link** (permanent
   booking link, e.g. `https://api.leadconnectorhq.com/widget/booking/…`).
   If the copied link ends in `/undefined` (the calendar has no custom URL), use the calendar's ID instead, shown
   under its name with a copy icon: `https://api.leadconnectorhq.com/widget/booking/<calendar ID>`.
   Scaliify uses the **Discovery Call** calendar.

## Step 7 — Put the values into the website (your computer)
1. Open the file `frontend/.env.local` in the project (create it if it does not exist).
2. Add these lines, replacing the parts in `<>`:

   ```
   GHL_PRIVATE_TOKEN=<the pit-… token from step 3>
   GHL_LOCATION_ID=<the Location ID from step 2>
   GHL_EMAIL_FROM=info@scaliify.com
   GHL_ASSIGNEE_EMAIL=<Sarah's GHL login email from step 6>
   NEXT_PUBLIC_CONSULTATION_URL=<Sarah's booking link from step 6>
   ```
3. Save, then tell me "GHL values added". I then run the setup script (`npm run ghl:setup`), which:
   - checks the token and Location ID work,
   - creates a **"Scaliify website"** folder with all Tool Finder custom fields,
   - finds the **Tool Finder leads** pipeline and its **New lead** stage, and Sarah's user,
   - prints the three remaining lines (pipeline, stage, Sarah's user ID) to add to `.env.local`.

## Step 8 — Test locally, then go live
1. We run the site on your computer and submit the Tool Finder, the newsletter and the contact form with **your own email**.
2. You check in GHL: the contact, its fields, tags, note, the opportunity, Sarah's task, and the emails in Conversations.
3. When everything is right, we add the same values in **Vercel → Project → Settings → Environment Variables**
   (Production, type **Secret**), and push to production. `GHL_ASSIGNEE_EMAIL` is only used by the setup script and
   is not needed in Vercel.
4. Vercel applies added or changed variables only to **new** deployments. After changing one (for example after
   rotating the token), push a commit so it goes through the pipeline, or use **Deployments → ⋯ → Redeploy**.
   `NEXT_PUBLIC_CONSULTATION_URL` is built into the page, so it always needs a new build.

---

## Instant alerts on Sarah's phone

Every inquiry except a plain newsletter signup creates a **task assigned to Sarah**. To get it as a push notification:

1. Install the **HighLevel** app (App Store / Google Play; listed as "HighLevel", not "GoHighLevel") and log in.
2. Allow notifications when the phone asks (or later in the phone's settings for the HighLevel app).
3. In GHL: profile picture → **Profile** (or **Settings → My Profile**) → **Notifications**, and tick **Mobile app** for
   **Task assigned to me** (labels vary slightly between versions).
4. Test with one Tool Finder or partnership submission. The app also has a notification test under **Settings**.

The team inbox (info@) also receives an email for each inquiry when `RESEND_API_KEY` is set in Vercel.

## Values reference

| Variable | Required | What it is |
|---|---|---|
| `GHL_PRIVATE_TOKEN` | yes | Private Integration token (step 3). Secret. |
| `GHL_LOCATION_ID` | yes | Sub-account (location) ID (step 2). |
| `GHL_EMAIL_FROM` | optional | Public sender of the results, partner-reply and confirmation emails. Defaults to `info@scaliify.com`. Never `access@scaliify.com`: that address is private (logins). |
| `GHL_ASSIGNEE_EMAIL` | recommended | Sarah's GHL login; the setup script turns it into `GHL_ASSIGNEE_USER_ID`. |
| `GHL_ASSIGNEE_USER_ID` | set by setup | Sarah's user ID: follow-up tasks and opportunities are assigned to her. |
| `GHL_PIPELINE_ID`, `GHL_PIPELINE_STAGE_ID` | set by setup | "Tool Finder leads" pipeline and its "New lead" stage. |
| `NEWSLETTER_SIGNING_SECRET` | set by setup | Random secret that signs newsletter confirmation links. Secret. |
| `NEXT_PUBLIC_CONSULTATION_URL` | recommended | Sarah's booking link for "Book a consultation". |

Rotate the token every 90 days, or at once if it was ever pasted into a chat, email or document:
Settings → Private Integrations → the integration → **Rotate and expire this token later** (or **now**),
then update `.env.local` and Vercel, and redeploy (step 8.4). Check it with `npm run ghl:setup`.

The website calls the API with the `2021-07-28` version header. With `v4`, the contact upsert rejects `locationId`
(HTTP 422), so do not change it without testing a form submission against GHL.

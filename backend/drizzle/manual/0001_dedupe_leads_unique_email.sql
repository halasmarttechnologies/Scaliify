-- Deduplicate `leads` by email, then enforce uniqueness.
--
-- WHY
-- `leadService.saveAssessmentSubmission` was documented as "insert or find
-- lead" but always inserted, so every tool-finder completion created another
-- row for the same person. The duplicate-submission guard that follows looks
-- up submissions by the *new* lead id, which by definition had none, so it
-- never fired either. Both are fixed in code; this reconciles the data.
--
-- RUN THIS BEFORE deploying the new schema. `npm run db:push` will try to
-- create the unique index and will FAIL while duplicate emails exist.
--
-- ORDER MATTERS: tool_finder_submissions.lead_id references leads(id) with
-- ON DELETE CASCADE. Deleting duplicate leads before repointing their
-- submissions would silently delete those submissions too.
--
-- Take a backup first. Wrap in a transaction so a surprise rolls back.

BEGIN;

-- 0. What are we about to merge? (review before committing)
--    SELECT lower(email) AS email, count(*) AS rows
--    FROM leads GROUP BY 1 HAVING count(*) > 1 ORDER BY 2 DESC;

-- 1. Normalise casing so 'A@b.com' and 'a@b.com' collapse together.
--    The application already lowercases on write; this fixes historic rows.
UPDATE leads
SET email = lower(email)
WHERE email <> lower(email);

-- 2. Pick a survivor per email: the oldest row, so the original source and
--    any sales progress on it are preserved.
CREATE TEMP TABLE lead_survivors ON COMMIT DROP AS
SELECT DISTINCT ON (email) email, id AS keep_id
FROM leads
ORDER BY email, created_at ASC, id ASC;

-- 3. Repoint every submission from a duplicate lead onto the survivor.
UPDATE tool_finder_submissions s
SET lead_id = v.keep_id
FROM leads l
JOIN lead_survivors v ON v.email = l.email
WHERE s.lead_id = l.id
  AND l.id <> v.keep_id;

-- 4. Carry forward any detail the survivor is missing but a duplicate has.
UPDATE leads k
SET
  phone        = COALESCE(NULLIF(k.phone, ''),        d.phone),
  job_title    = COALESCE(NULLIF(k.job_title, ''),    d.job_title),
  company_size = COALESCE(NULLIF(k.company_size, ''), d.company_size)
FROM (
  SELECT DISTINCT ON (l.email)
         l.email, l.phone, l.job_title, l.company_size
  FROM leads l
  JOIN lead_survivors v ON v.email = l.email
  WHERE l.id <> v.keep_id
  ORDER BY l.email, l.created_at DESC
) d
WHERE k.email = d.email;

-- 5. Remove the duplicates. Their submissions were repointed in step 3, so
--    the ON DELETE CASCADE now has nothing to take with it.
DELETE FROM leads l
USING lead_survivors v
WHERE l.email = v.email
  AND l.id <> v.keep_id;

-- 6. Replace the non-unique index with a unique one.
DROP INDEX IF EXISTS leads_email_idx;
CREATE UNIQUE INDEX leads_email_idx ON leads (email);

-- 7. Sanity check — must return no rows.
--    SELECT email, count(*) FROM leads GROUP BY 1 HAVING count(*) > 1;

COMMIT;

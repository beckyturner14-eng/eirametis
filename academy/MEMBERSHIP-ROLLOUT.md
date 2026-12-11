# Eirametis Academy — secure membership rollout

Working checklist, 11 December 2026. **This guide concerns the dedicated Eirametis Academy Supabase project only**: `hatyfpzhxrwvjfiqfyun`. Do not change any other Supabase project.

## Implemented

- Dedicated Supabase project and public *publishable* key in the GitHub Pages member sign-in client (no secret or service-role key).
- `public.academy_memberships`: user ID and status, default `pending`; only the member can read their own status. Learners cannot insert, change, delete, or approve memberships.
- `academy_private.create_pending_membership()`: a restricted trigger function automatically creates a pending membership record when Supabase Auth registers a user.
- `public.academy_member_lessons`: confidential teaching content, readable only to authenticated users with a database membership status of `approved`. Currently **empty** — no protected lesson material has been published.
- `public.academy_learner_progress`: authenticated learners may view, add and clear only their own study records. These records are self-reported, not graded.
- RLS is enabled on all three public tables. Policies and table privileges were checked; the Supabase security advisor showed no findings.
- `academy-access.html` includes the first sign-in and approval-status UI. It can show protected lessons when content is imported, but no public self-registration is offered yet.

## Administrator steps required before opening public registration

1. Open [Supabase Auth URL Configuration](https://supabase.com/dashboard/project/hatyfpzhxrwvjfiqfyun/auth/url-configuration).
2. Set the **Site URL** to `https://www.eirametis.com`. Add the exact allowed redirect `https://www.eirametis.com/academy-access.html` (and any intentional canonical `.com` variant if used). Email verification and recovery links must point to an approved live domain, not a localhost fallback.
3. Review [Auth Providers](https://supabase.com/dashboard/project/hatyfpzhxrwvjfiqfyun/auth/providers) and keep email confirmation enabled. Check email deliverability, rate limits and branded sender requirements before launching invitations.
4. Sign in as an administrator in Supabase Dashboard > Authentication > Users. Invite a controlled test account; complete email confirmation. The new `academy_memberships` record should be `pending`.
5. Sign in to `https://www.eirametis.com/academy-access.html` and confirm that the learner sees **Awaiting administrator approval** and cannot read member lessons.
6. Approve the **verified** test user via Supabase Table Editor in `public.academy_memberships` by changing its `status` from `pending` to `approved`. For an audit trail, also set `reviewed_at`. **Do not add an authenticated-user update policy to this table.**
7. Confirm that the test account sees approved status and that unapproved or unauthenticated users cannot read protected content.
8. Prepare and independently review course teaching materials *outside GitHub's public repository*, then import them into `academy_member_lessons` via administrator privileges. Existing public syllabuses alone are not protected course lessons.
9. Only after email redirect configuration and invitation tests pass, build or activate public sign-up, terms/privacy notices, password recovery, account management and an administrator approval interface. Avoid enabling a half-working public registration button.

## Example administrator-only approval SQL

Run only in the **Supabase Dashboard SQL Editor** with administrator authority, after verifying the user and approval decision:

```sql
-- Replace the email below with the verified test account.
UPDATE public.academy_memberships m
SET status = 'approved', reviewed_at = now()
FROM auth.users u
WHERE m.user_id = u.id
  AND u.email = 'verified-test-account@example.com'
  AND m.status = 'pending'
RETURNING m.user_id, m.status, m.reviewed_at;
```

This statement must never be embedded in the public website or exposed as a client-side action.

## Remaining product development

- Approved public registration / invitation onboarding and email template verification.
- Secure authoring/import and version control for protected teaching lessons.
- Accessibility testing and real-device validation of the authenticated dashboard.
- Cross-device course progress synchronisation and migration of legacy browser progress (do not overwrite existing progress).
- Instructor-marked assessments, review and appeal workflow.
- Certificate issuance only after evidence-based verified assessment, not after a local-storage progress event.

## Security commitments

Do not publish service-role/secret keys, protected lesson answer keys, user lists, sensitive submissions or unreviewed content in this GitHub Pages repo. Keep admin decisions server-side. The project's current manual approval model is intentional.

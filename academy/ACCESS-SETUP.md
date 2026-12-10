# Academy approval and protected content (deployment pending)

Public course IDs: `km`, `km-practice`. The other 48 courses require approval.

## Security warning
This repository is PUBLIC. The file `academy/secure-course-import.json` is temporary migration material and **is not protected**; the original `knowledge/learning-catalog.json` is also still public. Both must be purged from repository history and GitHub Pages builds before claims of protected intellectual property. Do NOT activate the 48 protected courses or market them as secured until they have been migrated to a dedicated Supabase project, removed from public builds/history, and tested with anonymous, pending, approved and revoked accounts. Merely deleting files from HEAD does not remove prior commits or cached copies. All content previously published must be treated as disclosed.

### Planned model
- Dedicated Academy Supabase project (never reuse the unrelated planner project).
- Email verification in Supabase Auth.
- Private memberships with `pending`, `approved`, `rejected`, `revoked` states; default pending, managed only by admins.
- Public metadata for all 50 course titles and counts, public lesson bodies only for the two preview courses.
- Approved-only reads of 48 member lesson bodies via RLS; admin approval through non-exposed server-side administrative channel.
- Row-level policies checked for anonymous, unapproved and approved users; no service key in GitHub/browser.
- Keep public Pages site and LMS progress UI, but use authenticated fetch for member content.
- Add Supabase Auth site URL, redirect allowlist and email confirmation configuration for https://www.eirametis.com.
- Verify HTTPS before accepting user credentials.

Current state: design prepared; backend not connected to this repository; no administrator assigned; no server-enforced access yet.

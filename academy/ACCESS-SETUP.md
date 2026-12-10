# Academy approval and protected content (deployment pending)

Public course IDs: `km`, `km-practice`. The other 48 courses require approval.

## Security warning
This repository is PUBLIC. The full 50-course JSON has been removed from current HEAD, as has the temporary `academy/secure-course-import.json` file. Both appeared in PUBLIC commits and thus remain accessible through Git history, forks and caches; existing content cannot be retroactively made secret. Remove historical publicly exposed objects where feasible and test GitHub Pages caching before asserting any access control. Do NOT activate the 48 protected courses or market them as secured until they have been migrated to a dedicated Supabase project, removed from public builds/history, and tested with anonymous, pending, approved and revoked accounts. Merely deleting files from HEAD does not remove prior commits or cached copies. All content previously published must be treated as disclosed.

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

Current state: public catalogue index plus two free lessons loaded by the current UI; the 48 other courses are not accessible through the live lesson reader but remain historically exposed. No backend Academy project configured, no administrator assigned, no server-enforced member access yet. Public authoring studio cannot reload the removed original source; local saved drafts may still work. Do not upload protected source JSON to public GitHub.

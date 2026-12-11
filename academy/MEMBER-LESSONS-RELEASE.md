# Eirametis Academy — Member-course production status

Updated 11 December 2026.

## First member courses: written draft release

| Course ID | Course title | Lesson count | Knowledge checks | Editorial status |
|---|---|---:|---:|---|
| `km-audit` | Knowledge Audits and Knowledge Mapping | 5 | 5 | Written v1, review pending |
| `key-role` | Key User Foundations and Responsibilities | 13 | 13 | Written v1, review pending |
| `content-types` | Types of Content | 12 | 12 | Written v1, review pending |

These **30 protected lessons** reside in the Eirametis Academy Supabase database, not in this public GitHub repository. The public course catalogue contains course metadata and syllabus descriptions only. Each protected lesson contains explanations, Noventra examples, practical exercises and one formative knowledge check. Lessons still require subject-matter/editorial review and accessibility testing before being described as final polished training.

The three introductory **free Knowledge Management** courses contain a separate 24-lesson set of written materials in `knowledge/learning-public.json` and printable practice workbooks.

## Member classroom

- `academy-access.html`: approved learners sign in; pending and suspended users cannot read protected lessons.
- `academy-auth.js`: secure lesson fetch under Supabase RLS, named course selector, course progress, lesson explanations and knowledge checks.
- Course links with `?course=...` open the specified member course when its lessons are available.
- Successful formative checks can add **self-reported** study records for the learner. This is not a verified qualification, final exam grade or instructor-reviewed capstone.
- Three applied course portfolio assignments are available within the authenticated classroom.

## Remaining production work

- **112 member-only courses** currently have public syllabuses but not full secured written lessons. There are 118 catalogue courses overall: three free written courses, three member written v1 courses and 112 syllabus-stage member courses.
- Prepare and review each lesson's full explanations, worked examples, task activities, question validity and assessment feedback.
- Produce narrated, accessible video lessons (video curriculum topics do not mean recordings exist).
- Test the sign-in and approve → access flow with a real learner in the deployed website. Database policies are enabled but no real-browser authentication test was performed during this implementation.
- Build an instructor assessment/feedback and credential-verification workflow before issuing certificates.
- Add secure paginated member-library loading as course content volume increases.
- **Security advisor warning:** Supabase Auth leaked-password protection is disabled. See https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection and review before opening public registration.

## Initial learner QA checklist

1. Confirm `academy-access.html` loads its pinned Supabase JavaScript client, member CSS and `academy-auth.js`.
2. Log in using an approved Academy test account; verify the three named member courses appear.
3. Choose `Knowledge Audits and Knowledge Mapping`, open lesson 1, check text and quiz choices, and confirm progress can be saved.
4. Sign out; verify member lesson text disappears from the interface.
5. Log in with a separate pending account and verify the protected library is blocked.
6. Verify all three initial courses can be accessed from the Course Catalogue through their individual links.
7. Confirm no protected answers, admin tokens, secret keys or personally identifying learner details are committed to public GitHub Pages files.

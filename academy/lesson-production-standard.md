# Eirametis Academy — Lesson production standard (v1)

Status: working standard, 11 December 2026. **A syllabus is not a finished lesson or video.**

## Standard course and lesson structure

Each course includes a learning outcome, prerequisites, a sequenced list of lessons, practical assignments, a course-level practice assessment, accessible printable resources and a clearly stated access status.

Each teaching lesson includes:
1. **Title and position** within the course. Keep the stable course ID and lesson index after launch to preserve progress.
2. **Observable objective** and estimated study time; list prerequisites or state none.
3. **Practical explanation** that uses clear terms, context, limitations and a real task.
4. **Worked example** from the fictional Noventra Technologies case. Distinguish facts, assumptions and unresolved questions.
5. **How to apply it**: task steps, when to escalate, examples and counterexamples.
6. **Common mistake or risk** with an explanation of the safer alternative.
7. **Active reflection** that requires learners to make a decision or justify a choice.
8. **Workplace exercise** producing a concrete document, workflow, decision, test or checklist.
9. **Success criteria** and an appropriate review/feedback mechanism.
10. **Three key takeaways**, a knowledge check with meaningful answer feedback, resources and navigation to the next lesson.

The three introductory KM courses currently contain 24 full lesson records with explanations, knowledge checks, Noventra examples and printable practice workbooks. A lesson's written content still needs editorial and subject-matter review before it is represented as professionally reviewed training.

## Video production acceptance checklist

- Video is made for **the particular lesson**, not a generic stock animation.
- Target 7–10 minutes, never less than 5 minutes for the current video-first programme.
- Professional motion graphics, calm 16:9 presentation, Eirametis brand colours (#101322, #7865E8, #49C9E8).
- Clear British English female narration with pacing verified against the actual recorded audio.
- Accurate on-screen terminology, accessible captions and complete narration transcript.
- An example and relevant exercise, not only definitions and aspirational messaging.
- Subject matter and accessibility QA completed; source and version recorded.
- Real playable MP4/WebM URL or appropriate media delivery configured. **Roadmap entries alone are not video files.**

## Assessments and certificates

- Lesson checks are formative and can be repeated.
- The three free KM courses have optional five-question browser-based practice assessments with explanation and an 80% suggested self-check mark.
- Printable workbook answers are stored in the user's browser; the site does not collect or grade them centrally.
- Professional programme capstone rubrics specify concrete deliverables and weighted evaluation criteria.
- **Do not issue verified course certificates, digital badges or accreditation claims solely on a local-browser answer or progress flag.** Issue credentials only after an authenticated, reviewable assessment and a documented issuing policy.
- Retakes, appeals, reasonable adjustments and the learner's evidence retention policy must be defined before a certificate launch.

## Membership and security

- The Eirametis Academy Supabase project has membership, protected-lesson and learner-progress tables.
- Row-level security separates each learner's membership/progress and only lets approved members read protected lessons.
- Member course details are public *syllabuses only*. Protected teaching content is not committed to a public GitHub Pages repository.
- Approval is administrative; public users cannot approve their own membership.
- The frontend signup/sign-in flow, email verification, administrator approval interface, secure content import, progress synchronization and certificate issuance remain **in development**.
- Never put a Supabase secret/service-role key into GitHub Pages source. Publishable keys may be public with proper RLS.

## Suggested first production milestone

For each of the 24 free KM lessons, complete an editorial review; for the first course, storyboard and produce narrated videos, verify captions, test exercises with representative learners, and check all quiz feedback. Then repeat using the same structure for the next two free courses. Professional programmes and member courses can follow once authenticated content delivery is operational.

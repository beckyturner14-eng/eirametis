# Eirametis Academy — course editorial standard (pilot v1)

Status: proposed editorial standard, pending human approval.
Reference model: **Change Management Basics** (`change-basics`), rewritten 2026-12-22 in `public.academy_member_lessons`.
Principle: **Knowledge into capability.** A learner should understand a concept, see how it works, practise it, and demonstrate sound judgement.

## Required lesson components
1. **Specific learning objective** — observable verb, meaningful task, conditions and, where suitable, a performance standard.
2. **Real teaching** — definitions, distinctions, why the topic matters, how and when to apply it, limitations, and non-obvious decisions; no repetitive meta-instructions that merely tell learners to 'define and document'.
3. **Subject-specific explanation** — each lesson must teach a distinct concept; avoid identical paragraphs, generic checklists, and irrelevant references to AI, governance or approvals.
4. **Worked example** — an explicitly fictional, industry-neutral and specific situation that shows inputs, decisions, action and observable consequence. Avoid employer-, supplier-, geography- and platform-specific assumptions.
5. **Application method** — a clear practical sequence, proportionate to the topic; not every lesson needs a RACI, dashboard, or approval gate.
6. **Practical exercise** — an original task with a tangible output and criteria to assess quality; include a realistic exception where relevant.
7. **Assessment** — plausible alternatives that require understanding, with one unambiguously correct answer and explanatory feedback. Use scenario and decision questions rather than obvious 'do the good thing' options. For deeper assessment, add case-based questions in the narrative while keeping the platform's supported quiz field intact.
8. **Takeaways and next step** — three precise takeaways, a relevant reflection prompt, and a connection to subsequent learning.
9. **Quality and accessibility** — clear English, accessible headings, manageable paragraphs, no unsupported performance promises, no confidential data, accurate terminology and no unverified policy instructions.
10. **Review and maintenance** — status remains `editorial_review_pending` until a subject-matter editor checks accuracy, examples, grammar, quiz validity, accessibility, and whether the promised learning time is plausible.

## Course-level checks
- Logical progression from Foundation through Intermediate to Advanced where relevant.
- Objectives, practice and assessments align across chapters; no generic repeated questions.
- Introductory lessons teach terminology before applying sophisticated models.
- Concepts and boundaries are consistent with related disciplines; minimise overlap and point to prerequisites.
- Capstone or end-of-course artefact where useful, with a transparent evaluation rubric.
- Ensure all lesson indices, titles, required JSONB keys and correct-answer indices remain compatible with the Learning Hub.
- Keep course identifiers and learner progress mappings stable during editorial rewrites.

## Review workflow
Draft -> SME accuracy check -> instructional design check -> quiz review -> editorial/accessibility check -> approved release -> scheduled review.

## Pilot scope
The eight lessons of Change Management Basics have been rewritten as `written_v2` draft lessons in Supabase. The catalogue retains `contentStatus: written_v1` for current frontend compatibility; use `editorialVersion: substantive_draft_v2` to distinguish them from generic first drafts. Neither label implies editorial approval. Apply this standard to further courses only after checking this pilot in the rendered Learning Hub.


## Mandatory end-of-course assessment and completion rule

- Every Academy course requires completion of every lesson **and** a passing final course assessment; lesson completion alone is not course completion.
- Final assessment pass threshold: **at least 80% correct** (round up to the next whole correct answer). Learners may retry failed attempts.
- The end-of-course assessment opens after all lessons are marked complete and appears as a required checkpoint in course navigation.
- Free-course assessment results are retained on the learner's current browser/device with existing free-course progress; signed-in member results are recorded per account in Supabase.
- The current Academy-wide baseline final assessment uses the course's existing lesson questions. The Change Management Basics course additionally has a specifically authored 12-question final. Before describing other finals as independent or editorially approved examinations, replace the reused baseline items with distinct, scenario-based final questions and review their distractors.
- Review status, assessment version and learner visibility must be checked when modifying question banks. A course must never show 100% complete without a recorded pass.
- These are educational Academy assessments, not independently proctored or externally accredited certifications.

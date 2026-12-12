# Project memory

## Product intent & audience

- "Crystal People" — a performance review / people-management prototype.
- Two distinct user experiences: **managers** (write/edit monthly reviews, score team members, add feedback, track team progress) and **employees** (personal performance timeline, score history, trends, AI reflections).
- Includes a demo login screen where the user picks a manager profile or any seeded employee profile — role-based demo, not full auth.

## Brand personality & voice

- Calm, polished, human-centered tone for feedback-oriented tooling ("calm, personal performance timeline").
- Feedback copy should feel constructive and clear; AI coach exists to improve feedback quality.

## Visual design & UX direction

- Two clearly separated flows: manager dashboard (team progress, monthly reviews, scoring, feedback, review editing) vs. employee dashboard (score history, timeline, trends, AI reflections).
- Prioritize polished, non-cookie-cutter design; production-worthy feature completeness.
- Graceful degradation patterns expected (e.g., AI assistant has fallback when unavailable).

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind, lucide-react icons; `@/` path alias — per `.bolt/prompt`.
- Data layer: Supabase, with seeded demo data (employees + reviews) so both dashboards are immediately explorable; shared team workspace model.
- AI feedback assistant deployed as a **secure server-side helper** — keep AI/API logic server-side, never expose keys client-side.
- Review cycle aligned to a fixed demo month (March 2026) rather than system current month — avoids mismatch between seeded data and live date logic.
- Quality bar: builds, type checks, and lint pass; unused references removed before delivery.

## Open questions & assumptions

- Real authentication (beyond demo profile selection) not yet implemented.
- Scoring rubric, review cadence beyond monthly, and multi-cycle persistence are unconfirmed.
- AI coach provider/model details and cost limits TBD.
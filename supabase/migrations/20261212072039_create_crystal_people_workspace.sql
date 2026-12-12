/*
# Create Crystal People workspace

1. New Tables
- `employees` — shared directory of team members used by both dashboards.
- `employees.id` — generated UUID primary key.
- `employees.full_name` — employee display name.
- `employees.email` — hardcoded demo login email and unique contact identifier.
- `employees.role_title` — employee role shown in the team directory.
- `employees.department` — department label used for context in the manager view.
- `employees.avatar_color` — stable color token used for the profile initials.
- `employees.created_at` — record creation timestamp.
- `monthly_reviews` — one row per employee review month.
- `monthly_reviews.id` — generated UUID primary key.
- `monthly_reviews.employee_id` — employee being reviewed.
- `monthly_reviews.review_month` — first day of the month represented by the review.
- `monthly_reviews.output_quality` — 1–5 output quality score.
- `monthly_reviews.attendance` — 1–5 attendance score.
- `monthly_reviews.teamwork` — 1–5 teamwork score.
- `monthly_reviews.comment` — written manager feedback.
- `monthly_reviews.manager_name` — display name of the manager submitting the review.
- `monthly_reviews.created_at` — review submission timestamp.

2. Security
- Enable row level security on both tables.
- Grant only the CRUD operations used by this no-auth prototype to anon and authenticated roles.
- Add separate SELECT, INSERT, UPDATE, and DELETE policies for each table.
- This is intentionally a single-tenant internal prototype with hardcoded demo login, so shared access is expected.

3. Seed Data
- Insert five demo employees and three historical review rows for the employee timeline.
- Seed inserts are conflict-safe and can be rerun.
*/

CREATE TABLE IF NOT EXISTS public.employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL UNIQUE,
  role_title text NOT NULL,
  department text NOT NULL,
  avatar_color text NOT NULL DEFAULT 'teal',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.monthly_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  review_month date NOT NULL,
  output_quality integer NOT NULL CHECK (output_quality BETWEEN 1 AND 5),
  attendance integer NOT NULL CHECK (attendance BETWEEN 1 AND 5),
  teamwork integer NOT NULL CHECK (teamwork BETWEEN 1 AND 5),
  comment text NOT NULL,
  manager_name text NOT NULL DEFAULT 'Morgan Lee',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (employee_id, review_month)
);

ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monthly_reviews ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.employees TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.monthly_reviews TO anon, authenticated;

DROP POLICY IF EXISTS "Shared team directory read" ON public.employees;
CREATE POLICY "Shared team directory read" ON public.employees FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Shared team directory insert" ON public.employees;
CREATE POLICY "Shared team directory insert" ON public.employees FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Shared team directory update" ON public.employees;
CREATE POLICY "Shared team directory update" ON public.employees FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Shared team directory delete" ON public.employees;
CREATE POLICY "Shared team directory delete" ON public.employees FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Shared reviews read" ON public.monthly_reviews;
CREATE POLICY "Shared reviews read" ON public.monthly_reviews FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Shared reviews insert" ON public.monthly_reviews;
CREATE POLICY "Shared reviews insert" ON public.monthly_reviews FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Shared reviews update" ON public.monthly_reviews;
CREATE POLICY "Shared reviews update" ON public.monthly_reviews FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Shared reviews delete" ON public.monthly_reviews;
CREATE POLICY "Shared reviews delete" ON public.monthly_reviews FOR DELETE TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS monthly_reviews_employee_month_idx ON public.monthly_reviews (employee_id, review_month DESC);

INSERT INTO public.employees (full_name, email, role_title, department, avatar_color)
VALUES
  ('Avery Morgan', 'avery@crystal.group', 'Product Designer', 'Product', 'teal'),
  ('Jordan Ellis', 'jordan@crystal.group', 'Operations Lead', 'Operations', 'amber'),
  ('Samira Patel', 'samira@crystal.group', 'Frontend Engineer', 'Engineering', 'blue'),
  ('Theo Bennett', 'theo@crystal.group', 'Client Partner', 'Growth', 'rose'),
  ('Maya Chen', 'maya@crystal.group', 'Content Strategist', 'Marketing', 'violet')
ON CONFLICT (email) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  role_title = EXCLUDED.role_title,
  department = EXCLUDED.department,
  avatar_color = EXCLUDED.avatar_color;

INSERT INTO public.monthly_reviews (employee_id, review_month, output_quality, attendance, teamwork, comment, manager_name)
SELECT id, DATE '2026-01-01', 4, 5, 4, 'Avery brought strong structure to the onboarding refresh and made space for thoughtful critique. Keep sharing early drafts with the wider team.', 'Morgan Lee'
FROM public.employees WHERE email = 'avery@crystal.group'
ON CONFLICT (employee_id, review_month) DO NOTHING;

INSERT INTO public.monthly_reviews (employee_id, review_month, output_quality, attendance, teamwork, comment, manager_name)
SELECT id, DATE '2026-02-01', 5, 5, 5, 'A standout month. The new component library is already reducing rework, and Avery has become a reliable partner across product and engineering.', 'Morgan Lee'
FROM public.employees WHERE email = 'avery@crystal.group'
ON CONFLICT (employee_id, review_month) DO NOTHING;

INSERT INTO public.monthly_reviews (employee_id, review_month, output_quality, attendance, teamwork, comment, manager_name)
SELECT id, DATE '2026-03-01', 4, 4, 5, 'Great momentum on the research synthesis. The next step is to turn the strongest insights into a concise set of decisions for the roadmap.', 'Morgan Lee'
FROM public.employees WHERE email = 'avery@crystal.group'
ON CONFLICT (employee_id, review_month) DO NOTHING;
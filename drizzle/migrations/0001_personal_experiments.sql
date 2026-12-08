CREATE TABLE public.personal_experiments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  subject_code text NOT NULL CHECK (subject_code IN ('22DS102006', '22IT102003')),
  content jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.personal_experiments TO authenticated;
GRANT ALL ON public.personal_experiments TO service_role;
ALTER TABLE public.personal_experiments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read personal experiments" ON public.personal_experiments FOR SELECT TO authenticated USING (auth.uid() = owner_id);
CREATE POLICY "Owners create personal experiments" ON public.personal_experiments FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners update personal experiments" ON public.personal_experiments FOR UPDATE TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners delete personal experiments" ON public.personal_experiments FOR DELETE TO authenticated USING (auth.uid() = owner_id);
CREATE INDEX personal_experiments_owner_subject_updated_idx ON public.personal_experiments (owner_id, subject_code, updated_at DESC);
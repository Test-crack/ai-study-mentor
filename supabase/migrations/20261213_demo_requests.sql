-- ============================================================
-- Migration: demo requests from the public landing page
-- Run this once in the Supabase SQL Editor.
--
-- Until it is run, the "Request Demo" form cannot save anything and
-- falls back to asking the visitor to send the request on WhatsApp.
--
-- To read the requests: Supabase dashboard -> Table Editor -> demo_requests.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.demo_requests (
  id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
  name        TEXT         NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  institute   TEXT         NOT NULL CHECK (char_length(institute) BETWEEN 2 AND 160),
  city        TEXT         CHECK (city IS NULL OR char_length(city) <= 80),
  -- Digits only; the site strips spaces, "+" and dashes before saving.
  whatsapp    TEXT         NOT NULL CHECK (whatsapp ~ '^[0-9]{10,13}$'),
  email       TEXT         CHECK (email IS NULL OR char_length(email) <= 160),
  language    TEXT         CHECK (language IS NULL OR language IN ('en', 'ml')),
  source      TEXT         CHECK (source IS NULL OR char_length(source) <= 60),
  -- For the team's own follow-up; the site never writes these.
  contacted   BOOLEAN      NOT NULL DEFAULT false,
  notes       TEXT
);

CREATE INDEX IF NOT EXISTS demo_requests_created_at_idx
  ON public.demo_requests (created_at DESC);

-- Row level security: the public site may add a row and do nothing else.
-- There is deliberately no SELECT, UPDATE or DELETE policy, so visitors can
-- never read or change the list. The dashboard uses the service role, which
-- is not restricted by these policies.
ALTER TABLE public.demo_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public site can submit a demo request" ON public.demo_requests;
CREATE POLICY "Public site can submit a demo request"
  ON public.demo_requests
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (contacted = false AND notes IS NULL);

REVOKE ALL ON public.demo_requests FROM anon, authenticated;
GRANT INSERT ON public.demo_requests TO anon, authenticated;

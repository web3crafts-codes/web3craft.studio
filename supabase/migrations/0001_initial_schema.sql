-- Web3Craft Migration 0001: Core Schema, Constraints & Indexes
-- Source of truth: Web3Craft_Master_Blueprint.md §7

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. IDENTITY & RBAC
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 100),
  status text not null default 'invited' check (status in ('invited', 'active', 'suspended')),
  last_seen_at timestamptz,
  version integer not null default 1 check (version >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z0-9_]{2,50}$'),
  label text not null check (char_length(label) between 2 and 80),
  description text not null default '',
  protected boolean not null default false,
  version integer not null default 1 check (version >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.permissions (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z0-9_-]+\.[a-z0-9_]+$'),
  description text not null default ''
);

create table if not exists public.user_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role_id uuid not null references public.roles(id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (user_id, role_id)
);

create table if not exists public.role_permissions (
  role_id uuid not null references public.roles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  primary key (role_id, permission_id)
);

create table if not exists public.staff_invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) <= 254),
  role_id uuid not null references public.roles(id) on delete restrict,
  invited_by uuid not null references public.profiles(id) on delete restrict,
  token_hash text not null unique, -- Never store raw invitation tokens
  expires_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'expired', 'revoked')),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 2. MEDIA ASSETS
-- ============================================================================
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  bucket text not null check (bucket in ('public-assets', 'private-assets', 'quarantine')),
  object_key text not null unique,
  mime text not null check (mime in ('image/jpeg', 'image/png', 'image/webp', 'image/avif')),
  bytes bigint not null check (bytes > 0 and bytes <= 10485760),
  width integer check (width is null or width > 0),
  height integer check (height is null or height > 0),
  alt text not null default '',
  visibility text not null default 'private' check (visibility in ('public', 'private')),
  owner_id uuid references public.profiles(id) on delete set null,
  scan_status text not null default 'quarantined' check (scan_status in ('quarantined', 'validated', 'rejected')),
  version integer not null default 1 check (version >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 3. PUBLIC CONTENT & CMS
-- ============================================================================
create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,100}$'),
  public_name text not null check (char_length(public_name) between 2 and 100),
  title text not null check (char_length(title) between 2 and 100),
  bio text not null default '',
  photo_id uuid references public.media_assets(id) on delete set null,
  skills jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'review', 'published', 'archived')),
  sort_order integer not null default 0,
  version integer not null default 1 check (version >= 1),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.team_social_links (
  id uuid primary key default gen_random_uuid(),
  team_member_id uuid not null references public.team_members(id) on delete cascade,
  platform text not null check (platform in ('linkedin', 'github', 'x', 'website', 'youtube', 'instagram')),
  url text not null check (url ~ '^https://')
);

create table if not exists public.service_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,100}$'),
  name text not null check (char_length(name) between 2 and 100),
  description text not null default '',
  status text not null default 'draft' check (status in ('draft', 'review', 'published', 'archived')),
  sort_order integer not null default 0,
  version integer not null default 1 check (version >= 1),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.service_categories(id) on delete restrict,
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,100}$'),
  title text not null check (char_length(title) between 2 and 120),
  summary text not null default '',
  body text not null default '',
  cover_id uuid references public.media_assets(id) on delete set null,
  status text not null default 'draft' check (status in ('draft', 'review', 'published', 'archived')),
  sort_order integer not null default 0,
  version integer not null default 1 check (version >= 1),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.service_features (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete cascade,
  title text not null,
  description text not null default '',
  sort_order integer not null default 0
);

create table if not exists public.service_faqs (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete cascade,
  question text not null,
  answer text not null,
  sort_order integer not null default 0
);

create table if not exists public.related_services (
  service_id uuid not null references public.services(id) on delete cascade,
  related_service_id uuid not null references public.services(id) on delete cascade,
  primary key (service_id, related_service_id),
  check (service_id <> related_service_id)
);

create table if not exists public.industries (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,100}$'),
  title text not null check (char_length(title) between 2 and 120),
  summary text not null default '',
  body text not null default '',
  cover_id uuid references public.media_assets(id) on delete set null,
  status text not null default 'draft' check (status in ('draft', 'review', 'published', 'archived')),
  version integer not null default 1 check (version >= 1),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.industry_services (
  industry_id uuid not null references public.industries(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete cascade,
  primary key (industry_id, service_id)
);

-- ============================================================================
-- 4. ENQUIRIES, CLIENTS & PRIVATE PROJECTS
-- ============================================================================
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (char_length(email) <= 254),
  company text check (company is null or char_length(company) <= 150),
  phone text check (phone is null or char_length(phone) <= 30),
  brief text not null check (char_length(brief) between 10 and 5000),
  budget_band text,
  timeline text,
  source text not null default 'start-a-project' check (source in ('start-a-project', 'contact')),
  status text not null default 'new' check (status in ('new', 'reviewing', 'qualified', 'converted', 'declined', 'spam', 'archived')),
  consent_at timestamptz not null,
  idempotency_key text not null unique,
  version integer not null default 1 check (version >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.enquiry_services (
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete restrict,
  primary key (enquiry_id, service_id)
);

create table if not exists public.enquiry_assignments (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete restrict,
  assigned_by uuid references public.profiles(id) on delete set null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.enquiry_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete restrict,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  company text not null default '',
  status text not null default 'active' check (status in ('active', 'inactive', 'archived')),
  consent_notes text not null default '',
  version integer not null default 1 check (version >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.client_contacts (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  name text not null,
  email text not null check (char_length(email) <= 254),
  phone text,
  is_primary boolean not null default false
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete restrict,
  enquiry_id uuid unique references public.enquiries(id) on delete set null,
  title text not null check (char_length(title) between 2 and 150),
  brief text not null default '',
  status text not null default 'planned' check (status in ('planned', 'active', 'on_hold', 'completed', 'cancelled')),
  start_date date,
  due_date date,
  completed_at timestamptz,
  version integer not null default 1 check (version >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_members (
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  responsibility text not null default '',
  primary key (project_id, user_id)
);

create table if not exists public.project_services (
  project_id uuid not null references public.projects(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete restrict,
  primary key (project_id, service_id)
);

create table if not exists public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  due_date date,
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'done')),
  version integer not null default 1 check (version >= 1)
);

create table if not exists public.project_notes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete restrict,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 5. PUBLIC CASE STUDIES, INSIGHTS & TESTIMONIALS
-- ============================================================================
create table if not exists public.case_studies (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete set null,
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,100}$'),
  title text not null check (char_length(title) between 2 and 150),
  public_client_label text not null default 'Confidential Client',
  challenge text not null default '',
  solution text not null default '',
  summary text not null default '',
  cover_id uuid references public.media_assets(id) on delete set null,
  consent_status text not null default 'pending' check (consent_status in ('pending', 'approved', 'revoked')),
  featured_rank integer,
  completed_at date,
  status text not null default 'draft' check (status in ('draft', 'review', 'published', 'archived')),
  version integer not null default 1 check (version >= 1),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.case_study_results (
  id uuid primary key default gen_random_uuid(),
  case_study_id uuid not null references public.case_studies(id) on delete cascade,
  metric text not null,
  value_text text not null,
  measurement_context text not null,
  evidence_private_ref text
);

create table if not exists public.case_study_services (
  case_study_id uuid not null references public.case_studies(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete cascade,
  primary key (case_study_id, service_id)
);

create table if not exists public.case_study_industries (
  case_study_id uuid not null references public.case_studies(id) on delete cascade,
  industry_id uuid not null references public.industries(id) on delete cascade,
  primary key (case_study_id, industry_id)
);

create table if not exists public.case_study_contributors (
  case_study_id uuid not null references public.case_studies(id) on delete cascade,
  team_member_id uuid not null references public.team_members(id) on delete cascade,
  primary key (case_study_id, team_member_id)
);

create table if not exists public.insights (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,100}$'),
  type text not null default 'article' check (type in ('article', 'research')),
  title text not null check (char_length(title) between 2 and 160),
  excerpt text not null default '',
  body text not null default '',
  cover_id uuid references public.media_assets(id) on delete set null,
  status text not null default 'draft' check (status in ('draft', 'review', 'published', 'archived')),
  version integer not null default 1 check (version >= 1),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,100}$'),
  name text not null
);

create table if not exists public.insight_topics (
  insight_id uuid not null references public.insights(id) on delete cascade,
  topic_id uuid not null references public.topics(id) on delete cascade,
  primary key (insight_id, topic_id)
);

create table if not exists public.research_authors (
  insight_id uuid not null references public.insights(id) on delete cascade,
  team_member_id uuid not null references public.team_members(id) on delete cascade,
  primary key (insight_id, team_member_id)
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  case_study_id uuid references public.case_studies(id) on delete set null,
  quote text not null,
  public_attribution text not null,
  consent_status text not null default 'pending' check (consent_status in ('pending', 'approved', 'revoked')),
  status text not null default 'draft' check (status in ('draft', 'review', 'published', 'archived')),
  version integer not null default 1 check (version >= 1),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 6. PAGES, SEO, REDIRECTS, SETTINGS, AUDIT, OUTBOX & RATE LIMITS
-- ============================================================================
create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,100}$'),
  title text not null,
  status text not null default 'draft' check (status in ('draft', 'review', 'published', 'archived')),
  version integer not null default 1 check (version >= 1),
  updated_at timestamptz not null default now()
);

create table if not exists public.page_sections (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.pages(id) on delete cascade,
  type text not null,
  validated_payload jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  enabled boolean not null default true
);

create table if not exists public.redirects (
  id uuid primary key default gen_random_uuid(),
  source_path text not null unique check (source_path ~ '^/[a-zA-Z0-9/_-]*$'),
  destination_path text not null check (destination_path ~ '^/[a-zA-Z0-9/_-]*$'),
  status_code integer not null default 301 check (status_code in (301, 308)),
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  validated_value jsonb not null default '{}'::jsonb,
  visibility text not null default 'private' check (visibility in ('public', 'private')),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  resource_type text not null,
  resource_id text not null,
  redacted_metadata jsonb not null default '{}'::jsonb,
  request_id text not null,
  occurred_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  resource_ref text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.outbox (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  attempts integer not null default 0 check (attempts >= 0),
  next_attempt_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'processing', 'sent', 'dead_letter')),
  dedupe_key text not null unique,
  last_error text,
  created_at timestamptz not null default now()
);

create table if not exists public.rate_limit_buckets (
  key_hash text not null,
  window_start timestamptz not null,
  count integer not null default 1 check (count >= 1),
  primary key (key_hash, window_start)
);

-- ============================================================================
-- 7. INDEXES
-- ============================================================================
create index if not exists idx_services_status_pub on public.services(status, published_at);
create index if not exists idx_services_category on public.services(category_id);
create index if not exists idx_case_studies_status_pub on public.case_studies(status, published_at);
create index if not exists idx_insights_status_pub on public.insights(status, published_at);
create index if not exists idx_enquiries_status_created on public.enquiries(status, created_at desc);
create index if not exists idx_enquiry_assignments_lookup on public.enquiry_assignments(user_id, active);
create index if not exists idx_projects_status_due on public.projects(status, due_date);
create index if not exists idx_audit_logs_occurred on public.audit_logs(occurred_at desc);
create index if not exists idx_outbox_drain on public.outbox(status, next_attempt_at);

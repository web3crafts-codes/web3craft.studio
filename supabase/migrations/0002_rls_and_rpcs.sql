-- Web3Craft Migration 0002: Grants, Row-Level Security (RLS), Seeds & Atomic RPCs
-- Security rules (AGENTS.md §4):
-- 1. Anonymous users can ONLY read published public records and allowlisted public settings.
-- 2. Drafts, private projects, clients, enquiries, audit logs, and outbox are NEVER readable by anon.
-- 3. Staff mutations require active profile + MFA AAL2 + specific permission key.
-- 4. Audit logs are append-only (no UPDATE or DELETE).
-- 5. SECURITY DEFINER functions use fixed search_path and explicit actor checks.

-- ============================================================================
-- 1. SECURITY HELPER FUNCTIONS
-- ============================================================================
create or replace function public.app_is_active_staff()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.status = 'active'
  );
$$;

create or replace function public.app_has_aal2()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select coalesce((auth.jwt() ->> 'aal') = 'aal2', false);
$$;

create or replace function public.app_has_permission(perm_key text)
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select public.app_is_active_staff()
    and public.app_has_aal2()
    and exists (
      select 1
      from public.user_roles ur
      join public.role_permissions rp on rp.role_id = ur.role_id
      join public.permissions perm on perm.id = rp.permission_id
      where ur.user_id = auth.uid()
        and perm.key = perm_key
    );
$$;

-- ============================================================================
-- 2. ENABLE RLS ON ALL TABLES
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.user_roles enable row level security;
alter table public.role_permissions enable row level security;
alter table public.staff_invitations enable row level security;
alter table public.media_assets enable row level security;
alter table public.team_members enable row level security;
alter table public.team_social_links enable row level security;
alter table public.service_categories enable row level security;
alter table public.services enable row level security;
alter table public.service_features enable row level security;
alter table public.service_faqs enable row level security;
alter table public.related_services enable row level security;
alter table public.industries enable row level security;
alter table public.industry_services enable row level security;
alter table public.enquiries enable row level security;
alter table public.enquiry_services enable row level security;
alter table public.enquiry_assignments enable row level security;
alter table public.enquiry_notes enable row level security;
alter table public.clients enable row level security;
alter table public.client_contacts enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.project_services enable row level security;
alter table public.project_milestones enable row level security;
alter table public.project_notes enable row level security;
alter table public.case_studies enable row level security;
alter table public.case_study_results enable row level security;
alter table public.case_study_services enable row level security;
alter table public.case_study_industries enable row level security;
alter table public.case_study_contributors enable row level security;
alter table public.insights enable row level security;
alter table public.topics enable row level security;
alter table public.insight_topics enable row level security;
alter table public.research_authors enable row level security;
alter table public.testimonials enable row level security;
alter table public.pages enable row level security;
alter table public.page_sections enable row level security;
alter table public.redirects enable row level security;
alter table public.site_settings enable row level security;
alter table public.audit_logs enable row level security;
alter table public.notifications enable row level security;
alter table public.outbox enable row level security;
alter table public.rate_limit_buckets enable row level security;

-- ============================================================================
-- 3. PUBLIC PUBLISHED-ONLY READ POLICIES
-- ============================================================================
create policy "Public read published service_categories"
  on public.service_categories for select
  using (status = 'published');

create policy "Public read published services"
  on public.services for select
  using (status = 'published');

create policy "Public read published service_features"
  on public.service_features for select
  using (exists (select 1 from public.services s where s.id = service_id and s.status = 'published'));

create policy "Public read published service_faqs"
  on public.service_faqs for select
  using (exists (select 1 from public.services s where s.id = service_id and s.status = 'published'));

create policy "Public read published industries"
  on public.industries for select
  using (status = 'published');

create policy "Public read published case_studies"
  on public.case_studies for select
  using (status = 'published' and consent_status = 'approved');

create policy "Public read published case_study_results"
  on public.case_study_results for select
  using (exists (select 1 from public.case_studies cs where cs.id = case_study_id and cs.status = 'published' and cs.consent_status = 'approved'));

create policy "Public read published insights"
  on public.insights for select
  using (status = 'published');

create policy "Public read published team_members"
  on public.team_members for select
  using (status = 'published');

create policy "Public read published testimonials"
  on public.testimonials for select
  using (status = 'published' and consent_status = 'approved');

create policy "Public read validated public media"
  on public.media_assets for select
  using (visibility = 'public' and scan_status = 'validated');

create policy "Public read allowlisted site_settings"
  on public.site_settings for select
  using (visibility = 'public');

create policy "Public read enabled redirects"
  on public.redirects for select
  using (enabled = true);

-- ============================================================================
-- 4. STAFF / ADMIN SCOPED POLICIES (ACTIVE + MFA AAL2 + PERMISSION)
-- ============================================================================
create policy "Staff read own profile"
  on public.profiles for select
  using (id = auth.uid() or public.app_has_permission('users.manage'));

create policy "Admin manage profiles"
  on public.profiles for update
  using (public.app_has_permission('users.manage'))
  with check (public.app_has_permission('users.manage'));

create policy "Admin read roles and permissions"
  on public.roles for select
  using (public.app_is_active_staff() and public.app_has_aal2());

create policy "Admin manage roles"
  on public.roles for all
  using (public.app_has_permission('roles.manage'))
  with check (public.app_has_permission('roles.manage'));

create policy "Admin read enquiries"
  on public.enquiries for select
  using (
    public.app_has_permission('enquiries.read')
    or (
      public.app_is_active_staff()
      and public.app_has_aal2()
      and exists (
        select 1 from public.enquiry_assignments ea
        where ea.enquiry_id = id and ea.user_id = auth.uid() and ea.active = true
      )
    )
  );

create policy "Admin update enquiries"
  on public.enquiries for update
  using (public.app_has_permission('enquiries.assign') or public.app_has_permission('enquiries.convert'))
  with check (public.app_has_permission('enquiries.assign') or public.app_has_permission('enquiries.convert'));

create policy "Admin read/write clients"
  on public.clients for all
  using (public.app_has_permission('clients.read'))
  with check (public.app_has_permission('clients.update'));

create policy "Admin read projects"
  on public.projects for select
  using (
    public.app_has_permission('projects.read')
    or (
      public.app_is_active_staff()
      and public.app_has_aal2()
      and exists (
        select 1 from public.project_members pm
        where pm.project_id = id and pm.user_id = auth.uid()
      )
    )
  );

create policy "Admin update projects"
  on public.projects for all
  using (public.app_has_permission('projects.update'))
  with check (public.app_has_permission('projects.update'));

create policy "Staff manage content categories"
  on public.service_categories for all
  using (public.app_has_permission('content.update') or public.app_has_permission('content.publish'))
  with check (public.app_has_permission('content.create') or public.app_has_permission('content.update'));

create policy "Staff manage services"
  on public.services for all
  using (public.app_has_permission('content.update') or public.app_has_permission('content.publish'))
  with check (public.app_has_permission('content.create') or public.app_has_permission('content.update'));

create policy "Staff manage case_studies"
  on public.case_studies for all
  using (public.app_has_permission('content.update') or public.app_has_permission('content.publish'))
  with check (public.app_has_permission('content.create') or public.app_has_permission('content.update'));

create policy "Staff manage insights"
  on public.insights for all
  using (public.app_has_permission('content.update') or public.app_has_permission('content.publish'))
  with check (public.app_has_permission('content.create') or public.app_has_permission('content.update'));

create policy "Admin read audit_logs"
  on public.audit_logs for select
  using (public.app_has_permission('audit.read'));

create policy "Staff read/update own notifications"
  on public.notifications for select
  using (recipient_id = auth.uid() and public.app_is_active_staff() and public.app_has_aal2());

create policy "Staff mark own notifications read"
  on public.notifications for update
  using (recipient_id = auth.uid() and public.app_is_active_staff() and public.app_has_aal2())
  with check (recipient_id = auth.uid());

-- ============================================================================
-- 5. ATOMIC ENQUIRY -> CLIENT & PROJECT CONVERSION RPC
-- ============================================================================
create or replace function public.convert_enquiry_to_project(
  p_enquiry_id uuid,
  p_project_title text,
  p_expected_version integer
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_enq public.enquiries%rowtype;
  v_client_id uuid;
  v_project_id uuid;
begin
  if not public.app_has_permission('enquiries.convert') then
    raise exception 'FORBIDDEN';
  end if;

  select * into v_enq from public.enquiries where id = p_enquiry_id for update;
  if not found then
    raise exception 'NOT_FOUND';
  end if;
  if v_enq.version <> p_expected_version then
    raise exception 'CONFLICT_VERSION';
  end if;
  if v_enq.status = 'converted' or exists (select 1 from public.projects where enquiry_id = p_enquiry_id) then
    raise exception 'ALREADY_CONVERTED';
  end if;

  insert into public.clients (name, company, status, consent_notes)
  values (v_enq.name, coalesce(v_enq.company, ''), 'active', 'Converted from enquiry ' || p_enquiry_id::text)
  returning id into v_client_id;

  insert into public.client_contacts (client_id, name, email, phone, is_primary)
  values (v_client_id, v_enq.name, v_enq.email, v_enq.phone, true);

  insert into public.projects (client_id, enquiry_id, title, brief, status)
  values (v_client_id, p_enquiry_id, p_project_title, v_enq.brief, 'planned')
  returning id into v_project_id;

  update public.enquiries
  set status = 'converted', version = version + 1, updated_at = now()
  where id = p_enquiry_id;

  insert into public.audit_logs (actor_id, action, resource_type, resource_id, redacted_metadata, request_id)
  values (auth.uid(), 'enquiry.converted', 'enquiry', p_enquiry_id::text, jsonb_build_object('projectId', v_project_id), gen_random_uuid()::text);

  return jsonb_build_object('clientId', v_client_id, 'projectId', v_project_id);
end;
$$;

-- ============================================================================
-- 6. SEED DEFAULT ROLES & PERMISSIONS (SAFE IDEMPOTENT CATALOGUE)
-- ============================================================================
insert into public.permissions (key, description) values
  ('enquiries.read', 'Read enquiries'),
  ('enquiries.assign', 'Assign enquiries to active staff'),
  ('enquiries.convert', 'Convert enquiries to clients and projects'),
  ('clients.read', 'Read client records'),
  ('clients.update', 'Create and update client records'),
  ('projects.read', 'Read private project workspaces'),
  ('projects.update', 'Create and update private projects'),
  ('content.create', 'Create draft content'),
  ('content.update', 'Edit draft content'),
  ('content.publish', 'Publish or unpublish content'),
  ('content.archive', 'Archive content'),
  ('seo.manage', 'Manage SEO metadata and redirects'),
  ('users.manage', 'Invite, suspend, and assign staff roles'),
  ('roles.manage', 'Manage roles and permission matrix'),
  ('audit.read', 'Read append-only audit logs'),
  ('settings.manage', 'Manage allowlisted site settings')
on conflict (key) do nothing;

insert into public.roles (key, label, description, protected) values
  ('master_admin', 'Master Admin', 'Full authorized governance and administration.', true),
  ('operations', 'Operations', 'Enquiries, clients, projects, and staff assignment.', false),
  ('content_manager', 'Content Manager', 'Draft and edit content and media.', false),
  ('seo_manager', 'SEO Manager', 'Manage SEO metadata, redirects, and sitemap.', false)
on conflict (key) do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on (
  (r.key = 'master_admin') or
  (r.key = 'operations' and p.key in (
    'enquiries.read',
    'enquiries.assign',
    'enquiries.convert',
    'clients.read',
    'clients.update',
    'projects.read',
    'projects.update'
  )) or
  (r.key = 'content_manager' and p.key in (
    'content.create',
    'content.update',
    'content.publish',
    'content.archive'
  )) or
  (r.key = 'seo_manager' and p.key in (
    'seo.manage'
  ))
)
on conflict do nothing;

# AGENTS.md — Web3Craft Permanent Project Instructions

> Source of truth: `Web3Craft_Master_Blueprint.md` (Version 1.0, 13 December 2026).
> Read `DECISIONS.md` and `PROGRESS.md` at the start of every session.

## 1. Authority & Scope
- **Web3Craft** is an internal-team, multi-service digital agency — **not** a freelancer marketplace and **not** exclusively a blockchain agency.
- **Confirmed stack (do not change without explicit owner approval):**
  - Full-stack **Next.js App Router** (TypeScript) modular monolith deployed on **Vercel**.
  - **Supabase** PostgreSQL, Auth, and Storage.
  - **No separate backend**, no Redis, and no separate worker service initially.
  - Styling with **Tailwind CSS** (optional Motion within 150–250ms, no autoplay/scroll hijacking).
  - Validation with **Zod**, Supabase SSR SDK.
- **Proposed vs. Confirmed:** Treat confirmed requirements as mandatory and all proposed details (exact colors, font, copy, schema details, API schemas, email/CAPTCHA providers, role matrix, retention policy) as **proposals subject to owner approval**.

## 2. Mandatory Implementation Order
1. **Public Website UI** (with clearly marked development-only mock data; no production submission).
2. **Owner review & approval** of Public UI.
3. **Admin Panel UI** (with clearly marked non-production mock data).
4. **Owner review & approval** of Admin UI, state transitions, fields, permission matrix, and retention.
5. **Backend Logic, Database, Auth & Synchronization** (ordered migrations, RLS, server-only DAL, domain services, repositories, API routes, cache revalidation, outbox, email/CAPTCHA integration).
6. **Testing, Security Review (OWASP ASVS 5 L2 target), Staging UAT, Production Launch.**

Do **not** skip ahead, deploy anything, or configure production credentials without explicit approval.

## 3. Content Integrity & Design Constraints
- **Never invent** business statistics (e.g., "100+ projects", "50+ clients", "5+ years"), client testimonials, real client names, addresses, or completed projects.
  - Mockup reference images contain illustrative placeholder stats/projects only — do **not** treat them as real claims.
  - In public UI development, either **hide** optional sections that have no real data or explicitly label dev-only mock placeholders so they cannot be mistaken for live claims.
- **Visual direction:**
  - Preserve the preferred homepage structure (header, hero, technologies strip, 8 service tiles, featured/latest work, about, industries, Discover/Plan/Build/Grow process, differentiators, approved testimonials, team, research/insights, FAQ, contact CTA, footer).
  - Avoid neon, violet, architecture/building stock imagery, and generic AI aesthetics.
  - Use bright, natural colors. Working palette (subject to final approval):
    - Ivory `#F6F4EE`, White `#FFFFFF`, Ink `#14231F`, Forest `#086747`, Deep Green `#064536`, Mint `#E4F2EB`, Amber `#C98A18` (decoration only, not small low-contrast text), Border `#DCE4DE`, Muted `#52645B`.
  - Font (proposed): Manrope or similar clean sans; headings 700, body 400–500.
  - Spacing: 4/8 scale, 12px card radius, 8px button radius, restrained shadows, no glow.
- **Responsive rules (CSS viewport widths):**
  - Test at `1440`, `1200`, `1024`, `800`, `768`, `390`, `360`, `320`, and `280` CSS px.
  - Desktop `>=1200px` (max 1280px container, 12 cols, 24px gutters, 2-column hero, 48–64px H1).
  - Tablet `768–1199px` (8 cols, 20px gutters, compact split at `900px+` else stacked, 36–44px H1).
  - Mobile `320–767px` (4 cols, 16px gutters, centered hero 28–32px / 24px narrow, laptop visual with contrast overlay, 2 stacked CTAs, 2-column service tiles; 1 column below 320px if needed).
  - Zero horizontal overflow. No text baked into background images.
- **Accessibility & Motion:**
  - WCAG 2.2 AA target, semantic landmarks, visible focus rings, keyboard navigation, accessible mobile menu drawer (focus trap, Escape, scroll lock), 44px touch targets where practical, reduced motion support.
  - Motion 150–250ms max; no autoplay or scroll hijacking.

## 4. Security & Privacy Rules (Never Weaken)
- Never weaken security or RLS to pass a test.
- Never place production secrets or credentials in source code, logs, or AI prompts.
- Browser → route/action → authentication/authorization → Zod validation → domain service → user-scoped Supabase repository → PostgreSQL RLS.
- Privileged service role key **only** in isolated server-only invitation/maintenance operations after explicit checks — never general CRUD.
- Public DTOs exclude all PII. Public pages read **published records only**. Admin/private responses use `no-store`.
- Private `projects` are separate from public `case_studies`. Drafts must never leak to public routes, sitemaps, or caches.
- Admin access requires active staff profile + MFA AAL2.
- All privileged mutations require CSRF/origin checks (cookie sessions), optimistic concurrency (`version`), audit logging, and idempotency where retryable.
- Uploads: validate actual bytes, strip EXIF, reject SVG by default, max 10MB (proposed), quarantine until validated.
- No arbitrary HTML/scripts in CMS editors; sanitize rich text with allowlist.
- OWASP ASVS 5 Level 2 is the verification target (never claim certification or "100% unhackable").

## 5. Planned Repository Structure
```
AGENTS.md
DECISIONS.md
PROGRESS.md
README.md
docs/
src/app/(public)/
src/app/(auth)/
src/app/admin/
src/app/api/v1/
src/components/{ui,public,admin}/
src/modules/{content,enquiries,clients,projects,identity,media,seo,notifications}/
src/lib/{supabase,auth,validation,security,cache}/
supabase/migrations/
supabase/tests/
tests/{unit,integration,e2e}/
```

## 6. Per-Step Workflow
At every step:
1. Plan changes and stay strictly within approved scope.
2. Implement cleanly with strict TypeScript.
3. Run applicable verification/tests and report exact files changed and any failures.
4. Update `PROGRESS.md` and `DECISIONS.md` for any new decisions, completions, or blockers.
5. Stop at owner approval gates before moving to the next major phase.

# DECISIONS.md — Web3Craft Architecture & Design Decisions

Status values: `CONFIRMED` (mandatory), `PROPOSED` (awaiting owner approval), `PENDING` (unresolved input required), `SUPERSEDED`.

| ID | Area | Decision | Status | Date | Notes |
| --- | --- | --- | --- | --- | --- |
| D-001 | Identity | Web3Craft is an internal-team, multi-service digital agency (not a marketplace, not exclusively blockchain). | CONFIRMED | 2026-12-13 | Blueprint §1 |
| D-002 | Architecture | Single Next.js App Router (TypeScript) modular monolith on Vercel + Supabase PostgreSQL/Auth/Storage. No separate backend, Redis, or worker initially. | CONFIRMED | 2026-12-13 | Blueprint §1, §6 |
| D-003 | Sequence | Build Public UI first → Admin UI second → Backend logic/schema/auth/integration third. | CONFIRMED | 2026-12-13 | Blueprint §1, §12 |
| D-004 | Content Integrity | No invented business statistics, client testimonials, completed projects, or fabricated addresses. | CONFIRMED | 2026-12-13 | Blueprint §3, §12, §17. Mockup images' "100+/50+/5+" stats are illustrative only. |
| D-005 | Visual Direction | Bright, natural palette; preserve preferred homepage structure; avoid neon, violet, building/architecture stock imagery, and generic AI aesthetics. | CONFIRMED | 2026-12-13 | Blueprint §1, §2 |
| D-006 | Color Palette | Ivory `#F6F4EE`, White `#FFFFFF`, Ink `#14231F`, Forest `#086747`, Deep Green `#064536`, Mint `#E4F2EB`, Amber `#C98A18` (decorative only), Border `#DCE4DE`, Muted `#52645B`. | PROPOSED | 2026-12-13 | Blueprint §2; awaiting final approval |
| D-007 | Typography | Manrope (or similar clean sans); headings 700, body 400–500. | PROPOSED | 2026-12-13 | Blueprint §2; awaiting final approval |
| D-008 | Brand Assets | Exact logo mark (SVG), favicon, and wordmark style (mockup shows an "X" / "W" mark). | PENDING | 2026-12-13 | Two slightly different marks appear in the reference mockups |
| D-009 | Public Copy & Data | Final agency copy, real services list, verified contact email/phone/social links, domain, team bios/photos, real projects/case studies, approved testimonials, FAQs. | PENDING | 2026-12-13 | Dev-only labeled placeholders or hidden sections during UI prototype |
| D-010 | Enquiries & CAPTCHA | Cloudflare Turnstile selected for public `/contact` and `/start-a-project` anti-bot protection; budget/timeline bands remain `[TBD]` until final copy approval. | CONFIRMED | 2026-12-19 | Owner selected Cloudflare Turnstile |
| D-011 | Email Provider | Resend selected for transactional email notifications & outbox drain. | CONFIRMED | 2026-12-19 | Owner selected Resend |
| D-012 | Legal & Governance | Privacy policy, Terms of Service, retention/deletion policy, final RBAC role/permission matrix, publishing approval workflow. | PENDING | 2026-12-13 | Blueprint §8, §10, §14 |
| D-013 | Hosting Plans | Vercel commercial-use plan and Supabase plan/cost verification before production launch. | PENDING | 2026-12-13 | Blueprint §12, §14 |
| D-014 | DB & API Contracts | Logical schema (49 entities) and `/api/v1` contract inventory. | PROPOSED | 2026-12-13 | Detailed SQL & OpenAPI deferred until after Admin UI approval |
| D-015 | Security Baseline | OWASP ASVS 5 Level 2 verification target; Supabase Auth MFA AAL2 for all admin actions; RLS on all exposed tables. | CONFIRMED | 2026-12-13 | Blueprint §8, §10 |

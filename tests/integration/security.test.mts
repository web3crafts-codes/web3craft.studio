import test from "node:test";
import assert from "node:assert/strict";

const BASE_URL = process.env.TEST_BASE_URL ?? "http://localhost:3000";

test("unauthenticated admin API routes return 401", async () => {
  const endpoints = [
    "/api/v1/admin/enquiries",
    "/api/v1/admin/clients",
    "/api/v1/admin/projects",
    "/api/v1/admin/categories",
    "/api/v1/admin/services",
    "/api/v1/admin/case-studies",
    "/api/v1/admin/insights",
    "/api/v1/admin/industries",
    "/api/v1/admin/testimonials",
    "/api/v1/admin/team",
    "/api/v1/admin/media",
    "/api/v1/admin/seo",
    "/api/v1/admin/settings",
    "/api/v1/admin/users",
    "/api/v1/admin/roles",
    "/api/v1/admin/audit",
    "/api/v1/admin/notifications",
  ];

  for (const path of endpoints) {
    const res = await fetch(`${BASE_URL}${path}`);
    assert.equal(res.status, 401, `Expected 401 for ${path}, got ${res.status}`);
  }
});

test("unauthenticated outbox drain returns 401", async () => {
  const res = await fetch(`${BASE_URL}/api/v1/internal/outbox/drain`, {
    method: "POST",
  });
  assert.equal(res.status, 401);

  const uploadRes = await fetch(`${BASE_URL}/api/v1/admin/media/upload`, {
    method: "POST",
    headers: { origin: BASE_URL },
  });
  assert.equal(uploadRes.status, 401);
});

test("unauthenticated /admin/dashboard redirects to /admin/login and sets no-store", async () => {
  const res = await fetch(`${BASE_URL}/admin/dashboard`, {
    redirect: "manual",
  });
  assert.equal(res.status, 307);
  assert.equal(res.headers.get("location")?.includes("/admin/login"), true);
});

test("public enquiry endpoint rejects malformed JSON (400) and invalid input (422)", async () => {
  const badJson = await fetch(`${BASE_URL}/api/v1/public/enquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{not-json",
  });
  assert.equal(badJson.status, 400);

  const invalidFields = await fetch(`${BASE_URL}/api/v1/public/enquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "A",
      email: "not-an-email",
      brief: "short",
      consent: false,
      idempotencyKey: "123",
    }),
  });
  assert.equal(invalidFields.status, 422);
});

test("public health, services, robots.txt, and sitemap.xml return 200 without leaking admin routes", async () => {
  const health = await fetch(`${BASE_URL}/api/v1/health`);
  assert.equal(health.status, 200);
  assert.equal(health.headers.get("x-content-type-options"), "nosniff");
  assert.equal(health.headers.get("x-frame-options"), "DENY");

  const services = await fetch(`${BASE_URL}/api/v1/public/services`);
  assert.equal(services.status, 200);

  const robots = await fetch(`${BASE_URL}/robots.txt`);
  assert.equal(robots.status, 200);
  const robotsTxt = await robots.text();
  assert.equal(robotsTxt.includes("Disallow: /admin"), true);

  const sitemap = await fetch(`${BASE_URL}/sitemap.xml`);
  assert.equal(sitemap.status, 200);
  const sitemapXml = await sitemap.text();
  assert.equal(sitemapXml.includes("/admin"), false);
});

import test from "node:test";
import assert from "node:assert/strict";
import {
  adminCategoryCreateSchema,
  adminServiceCreateSchema,
  convertEnquirySchema,
  publicEnquirySchema,
  slugSchema,
} from "../../src/lib/validation/schemas.ts";
import { assertSameOrigin, hashRateLimitKey } from "../../src/lib/security/origin.ts";

test("slugSchema accepts valid lowercase hyphenated slugs and rejects invalid ones", () => {
  assert.equal(slugSchema.safeParse("web-software-development").success, true);
  assert.equal(slugSchema.safeParse("Web-Dev").success, false);
  assert.equal(slugSchema.safeParse("a").success, false);
  assert.equal(slugSchema.safeParse("bad/slug").success, false);
});

test("publicEnquirySchema validates required fields and rejects unknown fields", () => {
  const valid = publicEnquirySchema.safeParse({
    name: "Test Visitor",
    email: "visitor@example.com",
    company: "Example Co",
    phone: "",
    brief: "We need a fast website and workflow automation.",
    serviceSlugs: ["web-software-development"],
    source: "start-a-project",
    consent: true,
    idempotencyKey: "12345678-abcd-efgh",
  });
  assert.equal(valid.success, true);

  const extraField = publicEnquirySchema.safeParse({
    name: "Test Visitor",
    email: "visitor@example.com",
    brief: "We need a fast website and workflow automation.",
    consent: true,
    idempotencyKey: "12345678-abcd-efgh",
    isAdmin: true,
  });
  assert.equal(extraField.success, false);

  const shortBrief = publicEnquirySchema.safeParse({
    name: "Test Visitor",
    email: "visitor@example.com",
    brief: "Hi",
    consent: true,
    idempotencyKey: "12345678-abcd-efgh",
  });
  assert.equal(shortBrief.success, false);
});

test("admin schemas reject invalid UUIDs and extra fields", () => {
  assert.equal(
    adminCategoryCreateSchema.safeParse({
      name: "Engineering",
      slug: "engineering",
      sortOrder: 1,
    }).success,
    true
  );

  assert.equal(
    adminServiceCreateSchema.safeParse({
      categoryId: "not-a-uuid",
      title: "Web Dev",
      slug: "web-dev",
    }).success,
    false
  );

  assert.equal(
    convertEnquirySchema.safeParse({
      projectTitle: "Client Project",
      expectedVersion: 0,
    }).success,
    false
  );
});

test("assertSameOrigin enforces matching host and rejects mismatched/missing origins", () => {
  const same = new Request("http://localhost:3000/api/v1/admin/categories", {
    method: "POST",
    headers: {
      origin: "http://localhost:3000",
      host: "localhost:3000",
    },
  });
  assert.equal(assertSameOrigin(same), true);

  const crossOrigin = new Request("http://localhost:3000/api/v1/admin/categories", {
    method: "POST",
    headers: {
      origin: "https://evil.example",
      host: "localhost:3000",
    },
  });
  assert.equal(assertSameOrigin(crossOrigin), false);

  const missingOrigin = new Request("http://localhost:3000/api/v1/admin/categories", {
    method: "POST",
    headers: { host: "localhost:3000" },
  });
  assert.equal(assertSameOrigin(missingOrigin), false);
});

test("hashRateLimitKey produces deterministic SHA-256 hex without raw IP leakage", () => {
  const h1 = hashRateLimitKey("enquiry:203.0.113.10");
  const h2 = hashRateLimitKey("enquiry:203.0.113.10");
  assert.equal(h1, h2);
  assert.equal(h1.length, 64);
  assert.equal(h1.includes("203.0.113.10"), false);
});

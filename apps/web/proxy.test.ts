import { describe, it, expect } from "vitest";
import { config } from "./proxy";

// Next compiles the matcher with path-to-regexp; for this pattern a plain
// anchored RegExp gives the same answer.
const matcher = new RegExp(`^${config.matcher[0]}$`);

describe("proxy matcher", () => {
  it("skips the liveness and readiness probes so they avoid the JWT decode", () => {
    expect(matcher.test("/api/health")).toBe(false);
    expect(matcher.test("/api/ready")).toBe(false);
  });

  it("only skips the exact probe paths, not routes that share the prefix", () => {
    expect(matcher.test("/api/healthz")).toBe(true);
    expect(matcher.test("/api/ready-orders")).toBe(true);
  });

  it("still runs for pages and other API routes", () => {
    expect(matcher.test("/dashboard")).toBe(true);
    expect(matcher.test("/auth/login")).toBe(true);
    expect(matcher.test("/api/register")).toBe(true);
  });

  it("still skips static assets", () => {
    expect(matcher.test("/_next/static/chunk.js")).toBe(false);
    expect(matcher.test("/logo.svg")).toBe(false);
  });
});

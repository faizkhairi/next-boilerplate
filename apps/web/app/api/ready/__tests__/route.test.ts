import { describe, it, expect, vi, beforeEach } from "vitest";

const queryRawMock = vi.fn();
const logErrorMock = vi.fn();

vi.mock("@/lib/db", () => ({
  prisma: {
    $queryRaw: (...args: unknown[]) => queryRawMock(...args),
  },
}));

vi.mock("@/lib/logger", () => ({
  logError: (...args: unknown[]) => logErrorMock(...args),
}));

import { GET } from "../route";

describe("GET /api/ready", () => {
  beforeEach(() => {
    queryRawMock.mockReset();
    logErrorMock.mockReset();
  });

  it("returns 200 with { status: 'ok' } when the database check succeeds", async () => {
    queryRawMock.mockResolvedValueOnce([{ "?column?": 1 }]);

    const response = await GET();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ status: "ok" });
    expect(logErrorMock).not.toHaveBeenCalled();
  });

  it("returns 503 and logs the error when the database check fails", async () => {
    const failure = new Error("connection refused");
    queryRawMock.mockRejectedValueOnce(failure);

    const response = await GET();

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({ status: "error" });
    expect(logErrorMock).toHaveBeenCalledWith(failure, { context: "ready" });
  });

  it("wraps a non-Error rejection before logging it", async () => {
    queryRawMock.mockRejectedValueOnce("boom");

    const response = await GET();

    expect(response.status).toBe(503);
    expect(logErrorMock).toHaveBeenCalledWith(
      expect.objectContaining({ message: "boom" }),
      { context: "ready" },
    );
  });
});

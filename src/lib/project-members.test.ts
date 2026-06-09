import { describe, it, expect } from "vitest";
import { getProjectMemberUserId } from "./project-members";

describe("getProjectMemberUserId", () => {
  it("reads snake_case user_id", () => {
    expect(getProjectMemberUserId({ user_id: "uuid-1" })).toBe("uuid-1");
  });

  it("reads camelCase userId", () => {
    expect(getProjectMemberUserId({ userId: "uuid-2" })).toBe("uuid-2");
  });

  it("reads nested user.id", () => {
    expect(getProjectMemberUserId({ user: { id: "uuid-3" } })).toBe("uuid-3");
  });

  it("returns undefined when no id is present", () => {
    expect(getProjectMemberUserId({ email: "a@b.com" })).toBeUndefined();
  });
});

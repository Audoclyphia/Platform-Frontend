import { describe, it, expect } from "vitest";
import { mergeWithDefaults, README_DEFAULTS } from "./config-defaults";

describe("mergeWithDefaults", () => {
  it("should return defaults for empty config", () => {
    const result = mergeWithDefaults({});
    expect(result.readme!.audience).toBe("developers");
    expect(result.readme!.tone).toBe("neutral");
  });

  it("should merge provided values with defaults", () => {
    const customConfig = {
      readme: {
        audience: "users" as const,
      }
    };
    const result = mergeWithDefaults(customConfig);
    expect(result.readme!.audience).toBe("users");
    expect(result.readme!.tone).toBe("neutral"); // Default preserved
  });

  it("should preserve manual markdown outputs if present", () => {
    const customConfig = {
      readme: {
        markdown: [{ file_path: "DOC.md", title: "Doc" }]
      }
    };
    const result = mergeWithDefaults(customConfig);
    expect(result.readme!.markdown).toHaveLength(1);
    expect(result.readme!.markdown?.[0].file_path).toBe("DOC.md");
  });

  it("should handle user_prompt at the root", () => {
    const result = mergeWithDefaults({ user_prompt: "test prompt" });
    expect(result.user_prompt).toBe("test prompt");
  });
});
